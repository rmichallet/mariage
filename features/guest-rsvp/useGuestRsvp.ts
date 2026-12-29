"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { getSupabaseClient } from "@/lib/supabase";
import type { Formula, GuestSuggestion, Household, LodgingNight } from "./types";

export function useGuestRsvp(token: string | null) {
  const [formula, setFormula] = useState<Formula | null>(null);
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<GuestSuggestion[]>([]);
  const [household, setHousehold] = useState<Household | null>(null);
  const [attending, setAttending] = useState<Record<string, boolean>>({});
  const [allergies, setAllergies] = useState<Record<string, string>>({});
  const [lodgingRequested, setLodgingRequested] = useState<boolean | null>(null);
  const [lodgingPeople, setLodgingPeople] = useState(0);
  const [lodgingNights, setLodgingNights] = useState<LodgingNight[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [validatingToken, setValidatingToken] = useState(Boolean(token));

  const presentCount = useMemo(
    () => Object.values(attending).filter(Boolean).length,
    [attending],
  );

  useEffect(() => {
    let active = true;
    setFormula(null);
    setHousehold(null);
    setSuggestions([]);
    setError("");

    if (!token) {
      setError("Ce lien d’invitation est incomplet. Utilisez le QR code reçu.");
      setValidatingToken(false);
      return;
    }

    setValidatingToken(true);
    async function validateToken() {
      try {
        const { data, error: requestError } = await getSupabaseClient().rpc(
          "get_invitation_formula",
          { p_token: token },
        );
        if (requestError) throw requestError;
        if (data !== "total" && data !== "ceremonies") {
          throw new Error("Ce lien d’invitation est invalide ou a été désactivé.");
        }
        if (active) setFormula(data);
      } catch (requestError) {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Impossible de vérifier ce lien d’invitation.",
          );
        }
      } finally {
        if (active) setValidatingToken(false);
      }
    }

    void validateToken();

    return () => {
      active = false;
    };
  }, [token]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!formula || !token || trimmed.length < 3 || household) {
      setSuggestions([]);
      return;
    }

    let active = true;
    const timer = window.setTimeout(async () => {
      setLoadingSuggestions(true);
      setError("");
      try {
        const { data, error: requestError } = await getSupabaseClient().rpc(
          "search_guests",
          { p_query: trimmed, p_token: token },
        );
        if (requestError) throw requestError;
        if (active) setSuggestions((data ?? []) as GuestSuggestion[]);
      } catch (requestError) {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "La recherche a échoué. Réessayez.",
          );
        }
      } finally {
        if (active) setLoadingSuggestions(false);
      }
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [formula, household, query, token]);

  async function selectGuest(guestId: string) {
    if (!token || !formula) return;
    setError("");
    setMessage("");
    try {
      const { data, error: requestError } = await getSupabaseClient().rpc(
        "get_guest_household",
        { p_guest_id: guestId, p_token: token },
      );
      if (requestError) throw requestError;

      const result = data as Household | null;
      if (!result) throw new Error("Cette invitation est introuvable.");
      if (result.formula !== formula) throw new Error("Cette invitation ne correspond pas à ce QR code.");

      const answers: Record<string, boolean> = {};
      const allergyAnswers: Record<string, string> = {};
      result.guests.forEach((guest) => {
        if (guest.attending !== null) answers[guest.id] = guest.attending;
        if (guest.allergies) allergyAnswers[guest.id] = guest.allergies;
      });

      setHousehold(result);
      setAttending(answers);
      setAllergies(allergyAnswers);
      setLodgingRequested(result.lodging_requested);
      setLodgingPeople(result.lodging_people ?? 0);
      setLodgingNights(result.lodging_nights ?? []);
      setQuery("");
      setSuggestions([]);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Impossible d’ouvrir cette invitation.",
      );
    }
  }

  async function submitResponse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!household) return;
    if (!token || !formula) {
      setError("Lien d’invitation invalide. Scannez à nouveau le QR code.");
      return;
    }
    setError("");
    setMessage("");

    if (household.guests.some((guest) => attending[guest.id] === undefined)) {
      setError("Indiquez une réponse pour chaque personne du foyer.");
      return;
    }
    if (
      household.formula === "total" &&
      (lodgingRequested === null ||
        (lodgingRequested && lodgingPeople < 1) ||
        (lodgingRequested && lodgingNights.length === 0) ||
        lodgingPeople > presentCount)
    ) {
      setError(
        "Indiquez les nuits souhaitées et le nombre de personnes hébergées, sans dépasser le nombre de participants.",
      );
      return;
    }

    setSaving(true);
    try {
      const guests = household.guests.map((guest) => ({
        guest_id: guest.id,
        attending: attending[guest.id],
        allergies:
          attending[guest.id] === true
            ? allergies[guest.id]?.trim() || null
            : null,
      }));
      const { error: requestError } = await getSupabaseClient().rpc(
        "save_household_rsvp",
        {
          p_guest_id: household.guests[0]?.id,
          p_token: token,
          p_guest_responses: guests,
          p_lodging_requested:
            household.formula === "total" ? lodgingRequested : null,
          p_lodging_people:
            household.formula === "total" && lodgingRequested
              ? lodgingPeople
              : household.formula === "total"
                ? 0
                : null,
          p_lodging_nights:
            household.formula === "total" && lodgingRequested
              ? lodgingNights
              : household.formula === "total"
                ? []
                : null,
        },
      );
      if (requestError) throw requestError;
      setMessage("Merci ! Votre réponse a bien été enregistrée.");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "L’enregistrement a échoué. Réessayez.",
      );
    } finally {
      setSaving(false);
    }
  }

  function resetHousehold() {
    setHousehold(null);
    setAttending({});
    setAllergies({});
    setLodgingRequested(null);
    setLodgingPeople(0);
    setLodgingNights([]);
    setMessage("");
    setError("");
  }

  return {
    attending,
    allergies,
    error,
    formula,
    household,
    loadingSuggestions,
    lodgingPeople,
    lodgingNights,
    lodgingRequested,
    message,
    presentCount,
    query,
    saving,
    setAttending,
    setAllergies,
    setLodgingPeople,
    setLodgingNights,
    setLodgingRequested,
    setQuery,
    selectGuest,
    suggestions,
    submitResponse,
    resetHousehold,
    validatingToken,
  };
}
