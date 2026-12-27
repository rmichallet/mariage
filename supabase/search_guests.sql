create or replace function public.search_guests(p_query text, p_token text)
returns table (guest_id uuid, guest_name text, household_name text)
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  query_text text := trim(coalesce(p_query, ''));
  invitation_formula public.invitation_formula;
begin
  if length(query_text) < 3 or length(query_text) > 80 then
    return;
  end if;

  select access.formula into invitation_formula
  from public.invitation_access access
  where length(coalesce(p_token, '')) between 32 and 128
    and access.token_hash = encode(digest(p_token, 'sha256'), 'hex');
  if invitation_formula is null then
    return;
  end if;

  query_text := replace(query_text, chr(92), chr(92) || chr(92));
  query_text := replace(query_text, '%', chr(92) || '%');
  query_text := replace(query_text, '_', chr(92) || '_');

  return query
    select g.id, g.full_name, h.name
    from public.guests g
    join public.households h on h.id = g.household_id
    where h.formula = invitation_formula
      and lower(g.full_name) like '%' || lower(query_text) || '%' escape chr(92)
    order by g.full_name
    limit 8;
end;
$$;

revoke all on function public.search_guests(text, text) from public, anon, authenticated;
grant execute on function public.search_guests(text, text) to anon, authenticated;
