alter table public.guests
  add column if not exists allergies text;

create or replace function public.get_guest_household(p_guest_id uuid, p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  invitation_formula public.invitation_formula;
  result jsonb;
begin
  select access.formula into invitation_formula
  from public.invitation_access access
  where length(coalesce(p_token, '')) between 32 and 128
    and access.token_hash = encode(digest(p_token, 'sha256'), 'hex');
  if invitation_formula is null then
    raise exception 'Lien d’invitation invalide.';
  end if;

  select jsonb_build_object(
    'id', h.id,
    'name', h.name,
    'formula', h.formula,
    'lodging_requested', h.lodging_requested,
    'lodging_people', h.lodging_people,
    'lodging_nights', h.lodging_nights,
    'deadline', (select rsvp_deadline from public.wedding_settings where id = true),
    'guests', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', g.id,
        'name', g.full_name,
        'attending', g.attending,
        'allergies', g.allergies
      ) order by g.full_name)
      from public.guests g
      where g.household_id = h.id
    ), '[]'::jsonb)
  )
  from public.guests selected
  join public.households h on h.id = selected.household_id
  where selected.id = p_guest_id
    and h.formula = invitation_formula
  into result;
  if result is null then
    raise exception 'Cette invitation ne correspond pas à ce QR code.';
  end if;
  return result;
end;
$$;

create or replace function public.save_household_rsvp(
  p_guest_id uuid,
  p_token text,
  p_guest_responses jsonb,
  p_lodging_requested boolean,
  p_lodging_people integer,
  p_lodging_nights text[]
)
returns void
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  household_row public.households%rowtype;
  roster_count integer;
  response_count integer;
  distinct_response_count integer;
  present_count integer;
  deadline timestamptz;
  invitation_formula public.invitation_formula;
begin
  select access.formula into invitation_formula
  from public.invitation_access access
  where length(coalesce(p_token, '')) between 32 and 128
    and access.token_hash = encode(digest(p_token, 'sha256'), 'hex');
  if invitation_formula is null then
    raise exception 'Lien d’invitation invalide.';
  end if;

  select h.* into household_row
  from public.guests selected
  join public.households h on h.id = selected.household_id
  where selected.id = p_guest_id and h.formula = invitation_formula
  for update of h;

  if not found then
    raise exception 'Cette invitation est introuvable.';
  end if;

  select rsvp_deadline into deadline
  from public.wedding_settings where id = true;
  if deadline is not null and now() > deadline then
    raise exception 'La date limite de réponse est dépassée.';
  end if;

  if jsonb_typeof(p_guest_responses) <> 'array' then
    raise exception 'Les réponses des invités sont invalides.';
  end if;

  select count(*) into roster_count
  from public.guests where household_id = household_row.id;

  select count(*), count(distinct response.guest_id),
         count(*) filter (where response.attending)
    into response_count, distinct_response_count, present_count
  from jsonb_to_recordset(p_guest_responses) as response(guest_id uuid, attending boolean);

  if response_count <> roster_count
    or distinct_response_count <> roster_count
    or exists (
      select 1
      from jsonb_to_recordset(p_guest_responses) as response(
        guest_id uuid,
        attending boolean,
        allergies text
      )
      left join public.guests g
        on g.id = response.guest_id and g.household_id = household_row.id
      where g.id is null
        or response.attending is null
        or length(coalesce(response.allergies, '')) > 500
    ) then
    raise exception 'La liste des réponses ou les informations alimentaires sont invalides.';
  end if;

  if household_row.formula = 'total' then
    if p_lodging_requested is null then
      raise exception 'Indiquez si vous souhaitez un hébergement.';
    end if;
    if p_lodging_requested and (
      p_lodging_people is null or p_lodging_people < 1 or p_lodging_people > present_count
    ) then
      raise exception 'Le nombre de personnes hébergées doit être compris entre 1 et le nombre de participants.';
    end if;
    if p_lodging_requested and (
      p_lodging_nights is null
      or cardinality(p_lodging_nights) < 1
      or cardinality(p_lodging_nights) > 2
      or not (p_lodging_nights <@ array['friday_saturday', 'saturday_sunday']::text[])
      or (
        cardinality(p_lodging_nights) = 2
        and not (p_lodging_nights @> array['friday_saturday', 'saturday_sunday']::text[])
      )
    ) then
      raise exception 'Sélectionnez une ou deux nuits d’hébergement valides.';
    end if;
    if not p_lodging_requested and (
      coalesce(p_lodging_people, 0) <> 0
      or coalesce(cardinality(p_lodging_nights), 0) <> 0
    ) then
      raise exception 'Le nombre de personnes et les nuits doivent être nuls si aucun hébergement n’est demandé.';
    end if;
  elsif p_lodging_requested is not null
    or p_lodging_people is not null
    or p_lodging_nights is not null then
    raise exception 'L’hébergement n’est pas disponible pour cette invitation.';
  end if;

  update public.guests g
  set attending = response.attending,
      allergies = case
        when response.attending then nullif(btrim(response.allergies), '')
        else null
      end,
      updated_at = now()
  from jsonb_to_recordset(p_guest_responses) as response(
    guest_id uuid,
    attending boolean,
    allergies text
  )
  where g.id = response.guest_id and g.household_id = household_row.id;

  update public.households
  set lodging_requested = p_lodging_requested,
      lodging_people = p_lodging_people,
      lodging_nights = coalesce(p_lodging_nights, array[]::text[]),
      updated_at = now()
  where id = household_row.id;
end;
$$;

create or replace function public.admin_dashboard()
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  result jsonb;
begin
  if not public.is_wedding_admin() then
    raise exception 'Accès réservé aux organisateurs.';
  end if;

  select jsonb_build_object(
    'deadline', (select rsvp_deadline from public.wedding_settings where id = true),
    'households', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', h.id,
        'name', h.name,
        'formula', h.formula,
        'response_status', case
          when household_stats.unanswered_count = 0
            and (
              h.formula = 'ceremonies'
              or h.lodging_requested is not null
                and (not h.lodging_requested or cardinality(h.lodging_nights) > 0)
            )
            then 'complete'
          else 'pending'
        end,
        'lodging_requested', h.lodging_requested,
        'lodging_people', h.lodging_people,
        'lodging_nights', h.lodging_nights,
        'guests', household_stats.guests
      ) order by h.name)
      from public.households h
      cross join lateral (
        select
          count(*) filter (where g.attending is null) as unanswered_count,
          coalesce(jsonb_agg(jsonb_build_object(
            'id', g.id,
            'name', g.full_name,
            'attending', g.attending,
            'allergies', g.allergies
          ) order by g.full_name), '[]'::jsonb) as guests
        from public.guests g
        where g.household_id = h.id
      ) household_stats
    ), '[]'::jsonb)
  ) into result;
  return result;
end;
$$;
