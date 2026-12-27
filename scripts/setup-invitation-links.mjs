import { createHash, randomBytes } from "node:crypto";
import { appendFile, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";

const envPath = resolve(process.cwd(), ".env.local");
let envText;
try {
  envText = await readFile(envPath, "utf8");
} catch (error) {
  if (error.code !== "ENOENT") throw error;
  envText = "";
}

function readEnvValue(name) {
  const line = envText
    .split(/\r?\n/)
    .find((entry) => entry.trimStart().startsWith(`${name}=`));
  if (!line) return "";
  return line.slice(line.indexOf("=") + 1).trim().replace(/^(['"])(.*)\1$/, "$2");
}

const tokens = {
  total: readEnvValue("INVITATION_TOKEN_TOTAL") || randomBytes(32).toString("base64url"),
  ceremonies:
    readEnvValue("INVITATION_TOKEN_CEREMONIES") ||
    randomBytes(32).toString("base64url"),
};

const missingEntries = Object.entries({
  INVITATION_TOKEN_TOTAL: tokens.total,
  INVITATION_TOKEN_CEREMONIES: tokens.ceremonies,
}).filter(([name]) => !readEnvValue(name));

if (missingEntries.length > 0) {
  const prefix = envText.length > 0 && !envText.endsWith("\n") ? "\n" : "";
  await appendFile(
    envPath,
    `${prefix}${missingEntries.map(([name, value]) => `${name}=${value}`).join("\n")}\n`,
    "utf8",
  );
  envText = await readFile(envPath, "utf8");
}

const supabaseUrl = readEnvValue("NEXT_PUBLIC_SUPABASE_URL");
const serviceRoleKey = readEnvValue("SUPABASE_SERVICE_ROLE_KEY");
if (!supabaseUrl || !serviceRoleKey) {
  throw new Error(
    "Configurez NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY dans .env.local.",
  );
}

const tokenRows = Object.entries(tokens).map(([formula, token]) => ({
  formula,
  token_hash: createHash("sha256").update(token).digest("hex"),
}));
const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false },
});
const { error } = await supabase
  .from("invitation_access")
  .upsert(tokenRows, { onConflict: "formula" });
if (error) throw error;

const configuredSiteUrl = readEnvValue("NEXT_PUBLIC_SITE_URL") || "http://localhost:3001";
const siteUrl = configuredSiteUrl.replace(/\/+$/, "");
const links = [
  `Invitation formule totale : ${siteUrl}/?invitation=${tokens.total}`,
  `Invitation cérémonie : ${siteUrl}/?invitation=${tokens.ceremonies}`,
].join("\n");
await writeFile(resolve(process.cwd(), "invitation-links.txt"), `${links}\n`, "utf8");

console.log("Liens d’invitation créés et enregistrés dans Supabase.");
console.log("Les deux liens sont enregistrés localement dans invitation-links.txt (fichier privé, ignoré par Git).");
console.log("Quand vous aurez le nom de domaine, définissez NEXT_PUBLIC_SITE_URL puis relancez cette commande.");
