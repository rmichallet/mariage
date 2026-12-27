import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

function parseCsv(text, expectedHeaders) {
  const firstLine = text.split(/\r?\n/, 1)[0] ?? "";
  const delimiter = firstLine.includes(";") ? ";" : ",";
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (quoted) {
      if (char === '"' && text[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        cell += char;
      }
    } else if (char === '"' && cell.length === 0) {
      quoted = true;
    } else if (char === delimiter) {
      row.push(cell.trim());
      cell = "";
    } else if (char === "\n") {
      row.push(cell.trim().replace(/\r$/, ""));
      if (row.some(Boolean)) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }
  if (quoted) throw new Error("CSV invalide : guillemet non fermé.");
  row.push(cell.trim().replace(/\r$/, ""));
  if (row.some(Boolean)) rows.push(row);
  if (rows.length < 2) throw new Error("Le CSV ne contient aucune donnée.");

  const headers = rows.shift().map((header) => header.replace(/^\uFEFF/, "").trim());
  for (const header of expectedHeaders) {
    if (!headers.includes(header)) {
      throw new Error(`Colonne obligatoire absente du CSV : ${header}`);
    }
  }
  return rows.map((values, rowIndex) => {
    if (values.length !== headers.length) {
      throw new Error(`Nombre de colonnes invalide à la ligne ${rowIndex + 2}.`);
    }
    return Object.fromEntries(headers.map((header, index) => [header, values[index]]));
  });
}

function booleanValue(value, label) {
  if (!value) return null;
  if (value.toLocaleLowerCase("fr") === "oui") return true;
  if (value.toLocaleLowerCase("fr") === "non") return false;
  throw new Error(`Valeur invalide pour ${label} : ${value}. Utilisez oui ou non.`);
}

const householdRows = parseCsv(
  await readFile(resolve(process.cwd(), "Foyers.csv"), "utf8"),
  ["nom_foyer", "formule", "reponse_hebergement", "nombre_personnes_hebergement"],
);
const guestRows = parseCsv(
  await readFile(resolve(process.cwd(), "Invites.csv"), "utf8"),
  ["nom", "nom_foyer", "presence"],
);

const householdsByName = new Map();
for (const row of householdRows) {
  const name = row.nom_foyer.trim();
  const formula = row.formule.trim();
  if (!name) throw new Error("Un foyer n’a pas de nom.");
  if (!["total", "ceremonies"].includes(formula)) {
    throw new Error(`Formule invalide pour « ${name} » : ${formula}.`);
  }
  const requested = booleanValue(row.reponse_hebergement.trim(), "reponse_hebergement");
  const existingCount = row.nombre_personnes_hebergement.trim();
  const people = existingCount ? Number(existingCount) : null;
  if (people !== null && (!Number.isInteger(people) || people < 0)) {
    throw new Error(`Nombre de personnes hébergées invalide pour « ${name} ».`);
  }
  householdsByName.set(name, { name, formula, requested, people });
}

const guestsByKey = new Map();
for (const row of guestRows) {
  const name = row.nom.trim();
  const householdName = row.nom_foyer.trim();
  if (!name || !householdName) throw new Error("Un invité ou son foyer est sans nom.");
  if (!householdsByName.has(householdName)) {
    throw new Error(`Le foyer « ${householdName} » de ${name} n’existe pas dans Foyers.csv.`);
  }
  const attending = booleanValue(row.presence.trim(), "presence");
  const key = `${householdName}\u0000${name.toLocaleLowerCase("fr")}`;
  if (guestsByKey.has(key)) throw new Error(`Invité en double : ${name} (${householdName}).`);
  guestsByKey.set(key, { name, householdName, attending });
}

for (const household of householdsByName.values()) {
  if (![...guestsByKey.values()].some((guest) => guest.householdName === household.name)) {
    throw new Error(`Le foyer « ${household.name} » n’a aucun invité.`);
  }
  if (household.formula === "ceremonies" && household.requested !== null) {
    throw new Error(`L’hébergement ne s’applique pas au foyer « ${household.name} ».`);
  }
}

if (process.argv.includes("--check")) {
  console.log(
    `Vérification terminée : ${householdsByName.size} foyers et ${guestsByKey.size} invités, données cohérentes.`,
  );
  process.exit(0);
}

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error(
    "Définissez NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY dans .env.local avant l’import.",
  );
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false },
});
const { data: currentHouseholds, error: readHouseholdsError } = await supabase
  .from("households")
  .select("id,name,lodging_requested,lodging_people");
if (readHouseholdsError) throw readHouseholdsError;
const currentHouseholdByName = new Map(
  (currentHouseholds ?? []).map((household) => [household.name, household]),
);

const householdPayload = [...householdsByName.values()].map((household) => {
  const existing = currentHouseholdByName.get(household.name);
  return {
    name: household.name,
    formula: household.formula,
    lodging_requested: household.requested ?? existing?.lodging_requested ?? null,
    lodging_people:
      household.people ?? existing?.lodging_people ?? null,
  };
});

const { error: upsertHouseholdsError } = await supabase
  .from("households")
  .upsert(householdPayload, { onConflict: "name" });
if (upsertHouseholdsError) throw upsertHouseholdsError;

const { data: savedHouseholds, error: savedHouseholdsError } = await supabase
  .from("households")
  .select("id,name");
if (savedHouseholdsError) throw savedHouseholdsError;
const householdIdByName = new Map(
  (savedHouseholds ?? []).map((household) => [household.name, household.id]),
);
const { data: existingGuests, error: readGuestsError } = await supabase
  .from("guests")
  .select("household_id,full_name,attending");
if (readGuestsError) throw readGuestsError;
const existingGuestByKey = new Map(
  (existingGuests ?? []).map((guest) => [
    `${guest.household_id}\u0000${guest.full_name.toLocaleLowerCase("fr")}`,
    guest,
  ]),
);

const guestPayload = [...guestsByKey.values()].map((guest) => {
  const householdId = householdIdByName.get(guest.householdName);
  if (!householdId) throw new Error(`Échec de création du foyer ${guest.householdName}.`);
  const existing = existingGuestByKey.get(
    `${householdId}\u0000${guest.name.toLocaleLowerCase("fr")}`,
  );
  return {
    household_id: householdId,
    full_name: guest.name,
    attending: guest.attending ?? existing?.attending ?? null,
  };
});

const { error: upsertGuestsError } = await supabase
  .from("guests")
  .upsert(guestPayload, { onConflict: "household_id,full_name" });
if (upsertGuestsError) throw upsertGuestsError;

console.log(
  `Import terminé : ${householdPayload.length} foyers et ${guestPayload.length} invités.`,
);
