import type { AdminHousehold } from "./types";

export function downloadRsvpCsv(households: AdminHousehold[]) {
  const rows = [
    [
      "nom_foyer",
      "formule",
      "nom_invite",
      "presence",
      "allergies",
      "reponse_hebergement",
      "nombre_personnes_hebergement",
      "nuits_hebergement",
    ],
    ...households.flatMap((household) =>
      household.guests.map((guest) => [
        household.name,
        household.formula,
        guest.name,
        guest.attending === null ? "" : guest.attending ? "oui" : "non",
        guest.allergies ?? "",
        household.lodging_requested === null
          ? ""
          : household.lodging_requested
            ? "oui"
            : "non",
        household.lodging_people?.toString() ?? "",
        household.lodging_nights
          .map((night) =>
            night === "friday_saturday"
              ? "vendredi 20 au samedi 21 août 2027"
              : "samedi 21 au dimanche 22 août 2027",
          )
          .join(" | "),
      ]),
    ),
  ];
  const csv = rows
    .map((row) =>
      row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(";"),
    )
    .join("\r\n");
  const url = URL.createObjectURL(
    new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "reponses-mariage.csv";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
