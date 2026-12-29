"use client";

import type { FormEvent } from "react";
import { downloadRsvpCsv } from "@/features/admin/exportCsv";
import type {
  AdminHousehold,
  DashboardStats,
  HouseholdFilter,
  LodgingNightSummary,
} from "@/features/admin/types";

type Props = {
  households: AdminHousehold[];
  filteredHouseholds: AdminHousehold[];
  lodgingByNight: LodgingNightSummary[];
  filter: HouseholdFilter;
  deadlineInput: string;
  busy: boolean;
  error: string;
  message: string;
  stats: DashboardStats;
  setFilter: (filter: HouseholdFilter) => void;
  setDeadlineInput: (deadline: string) => void;
  saveDeadline: (event: FormEvent<HTMLFormElement>) => void;
  signOut: () => void;
};

export default function AdminDashboardTemplate({
  households,
  filteredHouseholds,
  lodgingByNight,
  filter,
  deadlineInput,
  busy,
  error,
  message,
  stats,
  setFilter,
  setDeadlineInput,
  saveDeadline,
  signOut,
}: Props) {
  return (
    <main className="admin-shell">
      <header className="admin-topbar">
        <a className="back-link" href="/">← Site mariage</a>
        <button className="text-button" type="button" onClick={signOut}>Déconnexion</button>
      </header>
      <section className="dashboard-heading">
        <p className="eyebrow">ESPACE ORGANISATEURS</p>
        <h1>Suivi des réponses</h1>
        <p>Les réponses connues avant l’ouverture du site sont incluses.</p>
      </section>

      <section className="stats-grid" aria-label="Résumé des réponses">
        <article className="stat-card"><span>Foyers invités</span><strong>{stats.householdCount}</strong></article>
        <article className="stat-card"><span>Invités ayant répondu</span><strong>{stats.answeredCount} / {stats.guestCount}</strong></article>
        <article className="stat-card"><span>Présents</span><strong>{stats.presentCount}</strong></article>
        <article className="stat-card"><span>Demandes d’hébergement</span><strong>{stats.lodgingCount}</strong></article>
      </section>

      <section className="content-card deadline-card">
        <div>
          <p className="eyebrow">DATE LIMITE</p>
          <h2>Réponses modifiables jusqu’au</h2>
        </div>
        <form className="deadline-form" onSubmit={saveDeadline}>
          <input
            type="datetime-local"
            value={deadlineInput}
            onChange={(event) => setDeadlineInput(event.target.value)}
          />
          <button className="secondary-button" disabled={busy}>Enregistrer</button>
        </form>
      </section>

      <section className="content-card lodging-summary-card" aria-labelledby="lodging-summary-heading">
        <div className="lodging-summary-heading">
          <p className="eyebrow">HÉBERGEMENT</p>
          <h2 id="lodging-summary-heading">Demandes par nuit</h2>
          <p>Récapitulatif des demandes reçues, avant attribution des places.</p>
        </div>
        <div className="lodging-summary-grid">
          {lodgingByNight.map((summary) => (
            <article className="lodging-night-card" key={summary.night}>
              <h3>
                {summary.night === "friday_saturday"
                  ? "Vendredi 20 → samedi 21 août 2027"
                  : "Samedi 21 → dimanche 22 août 2027"}
              </h3>
              <p className="lodging-night-totals">
                <strong>{summary.personCount}</strong> personne(s) demandée(s)
                par <strong>{summary.householdCount}</strong> foyer(s)
              </p>
              {summary.households.length > 0 ? (
                <ul className="lodging-night-households">
                  {summary.households.map((household) => (
                    <li key={household.id}>
                      <span>{household.name}</span>
                      <strong>{household.people} personne(s)</strong>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="empty-state">Aucune demande pour cette nuit.</p>
              )}
            </article>
          ))}
        </div>
      </section>

      <section className="content-card response-card">
        <div className="table-heading">
          <div>
            <p className="eyebrow">INVITÉS</p>
            <h2>Liste des foyers</h2>
          </div>
          <div className="table-actions">
            <button
              className="secondary-button"
              type="button"
              onClick={() => downloadRsvpCsv(households)}
            >
              Exporter CSV
            </button>
            <select
              aria-label="Filtrer les foyers"
              value={filter}
              onChange={(event) => setFilter(event.target.value as HouseholdFilter)}
            >
              <option value="all">Tous les foyers</option>
              <option value="pending">En attente</option>
              <option value="lodging">Hébergement demandé</option>
              <option value="total">Formule soirée</option>
              <option value="ceremonies">Formule cérémonie</option>
            </select>
          </div>
        </div>
        <div className="household-table">
          {filteredHouseholds.map((household) => (
            <article className="household-card" key={household.id}>
              <div className="household-card-heading">
                <div>
                  <h3>{household.name}</h3>
                  <span className="pill">
                    {household.formula === "total"
                      ? "Cérémonie + soirée"
                      : "Cérémonie + vin d’honneur"}
                  </span>
                </div>
                <span
                  className={
                    household.response_status === "complete"
                      ? "response-status complete"
                      : "response-status"
                  }
                >
                  {household.response_status === "complete"
                    ? "Réponse complète"
                    : "En attente"}
                </span>
              </div>
              <ul className="admin-guest-list">
                {household.guests.map((guest) => (
                  <li key={guest.id}>
                    <div className="admin-guest-details">
                      <span>{guest.name}</span>
                      {guest.allergies && <small>Allergies / régime : {guest.allergies}</small>}
                    </div>
                    <span>
                      {guest.attending === null
                        ? "Sans réponse"
                        : guest.attending
                          ? "Présent"
                          : "Absent"}
                    </span>
                  </li>
                ))}
              </ul>
              {household.formula === "total" && (
                <p className="admin-lodging">
                  Hébergement :{" "}
                  {household.lodging_requested === null
                    ? "sans réponse"
                    : household.lodging_requested
                      ? `demandé pour ${household.lodging_people ?? 0} personne(s) par nuit — ${household.lodging_nights.length > 0
                        ? household.lodging_nights
                            .map((night) =>
                              night === "friday_saturday"
                                ? "vendredi 20 → samedi 21 août"
                                : "samedi 21 → dimanche 22 août",
                            )
                            .join(" et ")
                        : "nuits à préciser"} — à attribuer`
                      : "non demandé"}
                </p>
              )}
            </article>
          ))}
          {filteredHouseholds.length === 0 && (
            <p className="empty-state">Aucun foyer dans ce filtre.</p>
          )}
        </div>
      </section>

      {(error || message) && (
        <p
          className={error ? "error-message" : "success-message"}
          role={error ? "alert" : "status"}
        >
          {error || message}
        </p>
      )}
    </main>
  );
}
