"use client";

import Image from "next/image";
import type { FormEvent } from "react";
import type {
  Formula,
  GuestSuggestion,
  Household,
  LodgingNight,
} from "@/features/guest-rsvp/types";
import AccommodationSection from "./AccommodationSection";
import WeddingProgram from "./WeddingProgram";

type Props = {
  formula: Formula | null;
  query: string;
  suggestions: GuestSuggestion[];
  household: Household | null;
  attending: Record<string, boolean>;
  allergies: Record<string, string>;
  lodgingRequested: boolean | null;
  lodgingPeople: number;
  lodgingNights: LodgingNight[];
  presentCount: number;
  loadingSuggestions: boolean;
  saving: boolean;
  message: string;
  error: string;
  validatingToken: boolean;
  setQuery: (value: string) => void;
  setAttending: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  setAllergies: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  setLodgingRequested: (value: boolean | null) => void;
  setLodgingPeople: (value: number) => void;
  setLodgingNights: React.Dispatch<React.SetStateAction<LodgingNight[]>>;
  selectGuest: (guestId: string) => void;
  submitResponse: (event: FormEvent<HTMLFormElement>) => void;
  resetHousehold: () => void;
};

export default function GuestRsvpTemplate({
  formula,
  query,
  suggestions,
  household,
  attending,
  allergies,
  lodgingRequested,
  lodgingPeople,
  lodgingNights,
  presentCount,
  loadingSuggestions,
  saving,
  message,
  error,
  validatingToken,
  setQuery,
  setAttending,
  setAllergies,
  setLodgingRequested,
  setLodgingPeople,
  setLodgingNights,
  selectGuest,
  submitResponse,
  resetHousehold,
}: Props) {
  const title =
    formula === "total"
      ? "Invitation soirée"
      : formula === "ceremonies"
        ? "Invitation cérémonie"
        : "Invitation";

  return (
    <main className="page-shell">
      <header className="hero">
        <Image
          className="wedding-logo"
          src="/images/logo-romain-raissa.webp"
          alt="Logo du mariage de Raïssa et Romain, le 21 août 2027"
          width={640}
          height={640}
          priority
        />
        <p className="eyebrow">SITE DU MARIAGE DE RAÏSSA & ROMAIN</p>
        <h1>Notre plus beau voyage commence avec vous</h1>
        <p className="hero-subtitle">Samedi 21 août 2027 · Raïssa & Romain</p>
        <div className="hero-rule" />
        <p className="hero-note">Nous avons hâte de célébrer cette journée avec vous.</p>
      </header>

      {formula && (
        <nav className="tabs is-toggle is-toggle-rounded is-centered wedding-tabs" aria-label="Accès rapide aux rubriques">
          <ul>
            <li><a href="#programme">Programme</a></li>
            {formula === "total" && <li><a href="#accommodation-heading">Hébergement</a></li>}
            <li><a href="#rsvp-heading">Répondre au RSVP</a></li>
          </ul>
        </nav>
      )}

      {formula && <WeddingProgram formula={formula} />}
      {formula === "total" && <AccommodationSection />}

      <section className="content-card" aria-labelledby="rsvp-heading">
        <div className="section-heading">
          <p className="eyebrow">VOTRE INVITATION</p>
          <h2 id="rsvp-heading">{title}</h2>
          <p>Retrouvez votre foyer pour répondre à notre invitation.</p>
        </div>

        {!formula ? (
          <p className="status-text" role={error ? "alert" : "status"}>
            {validatingToken ? "Vérification de votre invitation…" : error}
          </p>
        ) : !household ? (
          <div className="search-area">
            <div className="field">
              <label className="label" htmlFor="guest-search">Rechercher le nom d’un invité</label>
              <div className="control">
                <input
                  className="input is-medium"
                  id="guest-search"
                  type="search"
                  autoComplete="off"
                  placeholder="Ex. Camille Martin"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>
            </div>
            <p className="helper-text">
              Saisissez au moins trois caractères. La recherche fonctionne aussi au milieu du nom.
            </p>
            {loadingSuggestions && <p className="status-text">Recherche…</p>}
            {suggestions.length > 0 && (
              <ul className="suggestions" aria-label="Résultats de recherche">
                {suggestions.map((suggestion) => (
                  <li key={suggestion.guest_id}>
                    <button
                      type="button"
                      onClick={() => selectGuest(suggestion.guest_id)}
                    >
                      <span>{suggestion.guest_name}</span>
                      <small>{suggestion.household_name}</small>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {query.trim().length >= 3 &&
              !loadingSuggestions &&
              suggestions.length === 0 &&
              !error && (
                <p className="status-text">
                  Aucun nom trouvé. Vérifiez l’orthographe ou contactez-nous.
                </p>
              )}
          </div>
        ) : (
          <form className="rsvp-form" onSubmit={submitResponse}>
            <div className="household-header">
              <div>
                <p className="eyebrow">FOYER</p>
                <h3>{household.name}</h3>
              </div>
              <button className="text-button" type="button" onClick={resetHousehold}>
                Changer de foyer
              </button>
            </div>
            {household.deadline && (
              <p className="deadline-note">
                Merci de répondre avant le{" "}
                {new Date(household.deadline).toLocaleString("fr-FR", {
                  dateStyle: "long",
                  timeStyle: "short",
                })}
                .
              </p>
            )}

            <fieldset className="guest-list">
              <legend>Qui sera présent ?</legend>
              {household.guests.map((guest) => (
                <div className="box guest-card" key={guest.id}>
                  <div className="guest-row">
                    <span className="guest-name">{guest.name}</span>
                    <div className="choice-group" role="group" aria-label={`Présence de ${guest.name}`}>
                      <label className={attending[guest.id] === true ? "choice selected" : "choice"}>
                        <input
                          className="radio"
                          type="radio"
                          name={`attendance-${guest.id}`}
                          checked={attending[guest.id] === true}
                          onChange={() =>
                            setAttending((answers) => ({
                              ...answers,
                              [guest.id]: true,
                            }))
                          }
                        />
                        Présent
                      </label>
                      <label className={attending[guest.id] === false ? "choice selected" : "choice"}>
                        <input
                          className="radio"
                          type="radio"
                          name={`attendance-${guest.id}`}
                          checked={attending[guest.id] === false}
                          onChange={() =>
                              {
                                setAttending((answers) => ({
                                  ...answers,
                                  [guest.id]: false,
                                }));
                                setAllergies((answers) => {
                                  const updated = { ...answers };
                                  delete updated[guest.id];
                                  return updated;
                                });
                              }
                          }
                        />
                        Absent
                      </label>
                    </div>
                  </div>
                  {attending[guest.id] === true && (
                    <div className="field allergy-field">
                      <label className="label" htmlFor={`allergies-${guest.id}`}>
                        Allergies ou régime alimentaire <span className="optional-label">facultatif</span>
                      </label>
                      <div className="control">
                        <textarea
                          className="textarea"
                          id={`allergies-${guest.id}`}
                          maxLength={500}
                          rows={2}
                          placeholder="Laissez vide si aucun"
                          value={allergies[guest.id] ?? ""}
                          onChange={(event) =>
                            setAllergies((answers) => ({
                              ...answers,
                              [guest.id]: event.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </fieldset>

            <p className="attendance-total">
              {presentCount} personne{presentCount > 1 ? "s" : ""} présente{presentCount > 1 ? "s" : ""}
            </p>

            {household.formula === "total" && (
              <section className="lodging-section" id="lodging-request">
                <div>
                  <p className="eyebrow">HÉBERGEMENT</p>
                  <h3>Souhaitez-vous un hébergement au Domaine de la Plume ?</h3>
                  <p>Dans la limite des places disponibles. Nous vous confirmerons l’attribution après réception des réponses. Le nombre de personnes indiqué s’applique à chaque nuit sélectionnée.</p>
                </div>
                <div className="choice-group lodging-choices" role="group" aria-label="Demande d’hébergement">
                  <label className={lodgingRequested === true ? "choice selected" : "choice"}>
                    <input
                      type="radio"
                      name="lodging"
                      checked={lodgingRequested === true}
                      onChange={() => {
                        setLodgingRequested(true);
                        setLodgingPeople(Math.min(Math.max(lodgingPeople, 1), presentCount));
                      }}
                    />
                    Oui
                  </label>
                  <label className={lodgingRequested === false ? "choice selected" : "choice"}>
                    <input
                      type="radio"
                      name="lodging"
                      checked={lodgingRequested === false}
                      onChange={() => {
                        setLodgingRequested(false);
                        setLodgingPeople(0);
                        setLodgingNights([]);
                      }}
                    />
                    Non
                  </label>
                </div>
                {lodgingRequested && (
                  <>
                    <fieldset className="lodging-nights">
                      <legend>Quelles nuits souhaitez-vous réserver ?</legend>
                      <label className={lodgingNights.includes("friday_saturday") ? "choice selected" : "choice"}>
                        <input
                          className="checkbox"
                          type="checkbox"
                          name="lodging-night"
                          checked={lodgingNights.includes("friday_saturday")}
                          onChange={(event) =>
                            setLodgingNights((nights) =>
                              event.target.checked
                                ? [...nights, "friday_saturday"]
                                : nights.filter((night) => night !== "friday_saturday"),
                            )
                          }
                        />
                        Vendredi 20 → samedi 21 août 2027
                      </label>
                      <label className={lodgingNights.includes("saturday_sunday") ? "choice selected" : "choice"}>
                        <input
                          className="checkbox"
                          type="checkbox"
                          name="lodging-night"
                          checked={lodgingNights.includes("saturday_sunday")}
                          onChange={(event) =>
                            setLodgingNights((nights) =>
                              event.target.checked
                                ? [...nights, "saturday_sunday"]
                                : nights.filter((night) => night !== "saturday_sunday"),
                            )
                          }
                        />
                        Samedi 21 → dimanche 22 août 2027
                      </label>
                    </fieldset>
                    <label className="lodging-count">
                      Nombre de personnes concernées par nuit
                      <input
                        type="number"
                        min={1}
                        max={presentCount}
                        value={lodgingPeople}
                        onChange={(event) =>
                          setLodgingPeople(Number(event.target.value))
                        }
                        disabled={presentCount === 0}
                      />
                    </label>
                  </>
                )}
              </section>
            )}

            {message && <p className="success-message" role="status">{message}</p>}
            <button className="button is-primary submit-button" type="submit" disabled={saving}>
              {saving ? "Enregistrement…" : "Confirmer ma réponse"}
            </button>
          </form>
        )}

        {formula && error && <p className="error-message" role="alert">{error}</p>}
      </section>

      <footer className="site-footer">
        <p>Avec toute notre affection, Romain & Raïssa</p>
        <a href="/admin">Espace organisateurs</a>
      </footer>
    </main>
  );
}
