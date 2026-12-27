"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabaseClient } from "@/lib/supabase";
import type {
  DashboardPayload,
  DashboardStats,
  HouseholdFilter,
  LodgingNightSummary,
} from "./types";

function isDashboardPayload(value: unknown): value is DashboardPayload {
  if (!value || typeof value !== "object") return false;
  const payload = value as Partial<DashboardPayload>;
  return Array.isArray(payload.households);
}

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export function useAdminDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [dashboard, setDashboard] = useState<DashboardPayload | null>(null);
  const [filter, setFilter] = useState<HouseholdFilter>("all");
  const [deadlineInput, setDeadlineInput] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    let unsubscribe = () => {};

    async function initializeAuth() {
      try {
        const supabase = getSupabaseClient();
        const { data, error: requestError } = await supabase.auth.getSession();
        if (requestError) throw requestError;
        if (active) setUser(data.session?.user ?? null);

        const { data: subscription } = supabase.auth.onAuthStateChange(
          (_event, session) => setUser(session?.user ?? null),
        );
        unsubscribe = () => subscription.subscription.unsubscribe();
      } catch (authError) {
        if (active) setError(getErrorMessage(authError, "La connexion a échoué."));
      } finally {
        if (active) setAuthLoading(false);
      }
    }

    void initializeAuth();
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!user) {
      setDashboard(null);
      return;
    }
    let active = true;

    async function loadDashboard() {
      setError("");
      try {
        const { data, error: requestError } =
          await getSupabaseClient().rpc("admin_dashboard");
        if (requestError) throw requestError;
        if (!isDashboardPayload(data)) {
          throw new Error("Le tableau de bord a renvoyé des données invalides.");
        }
        if (active) {
          setDashboard(data);
          setDeadlineInput(
            data.deadline ? new Date(data.deadline).toISOString().slice(0, 16) : "",
          );
        }
      } catch (loadError) {
        if (active) {
          setError(
            getErrorMessage(loadError, "Impossible de charger le tableau de bord."),
          );
        }
      }
    }

    void loadDashboard();
    return () => {
      active = false;
    };
  }, [user]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const { error: requestError } = await getSupabaseClient().auth.signInWithPassword({
        email,
        password,
      });
      if (requestError) throw requestError;
    } catch (signInError) {
      setError(getErrorMessage(signInError, "La connexion a échoué."));
    } finally {
      setBusy(false);
    }
  }

  async function saveDeadline(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);
    try {
      const deadline = deadlineInput
        ? new Date(deadlineInput).toISOString()
        : null;
      const { error: requestError } = await getSupabaseClient().rpc(
        "admin_set_deadline",
        { p_deadline: deadline },
      );
      if (requestError) throw requestError;
      setMessage("La date limite a été mise à jour.");
    } catch (saveError) {
      setError(
        getErrorMessage(saveError, "Impossible d’enregistrer la date limite."),
      );
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    try {
      const { error: requestError } = await getSupabaseClient().auth.signOut();
      if (requestError) throw requestError;
    } catch (signOutError) {
      setError(getErrorMessage(signOutError, "La déconnexion a échoué."));
    }
  }

  const households = dashboard?.households ?? [];
  const filteredHouseholds = useMemo(
    () =>
      households.filter((household) => {
        if (filter === "pending") return household.response_status === "pending";
        if (filter === "lodging") return household.lodging_requested === true;
        if (filter === "total") return household.formula === "total";
        if (filter === "ceremonies") return household.formula === "ceremonies";
        return true;
      }),
    [filter, households],
  );

  const stats = useMemo<DashboardStats>(() => {
    const guests = households.flatMap((household) => household.guests);
    return {
      householdCount: households.length,
      guestCount: guests.length,
      answeredCount: guests.filter((guest) => guest.attending !== null).length,
      presentCount: guests.filter((guest) => guest.attending === true).length,
      lodgingCount: households.filter(
        (household) => household.lodging_requested === true,
      ).length,
    };
  }, [households]);

  const lodgingByNight = useMemo<LodgingNightSummary[]>(
    () =>
      (["friday_saturday", "saturday_sunday"] as const).map((night) => {
        const nightHouseholds = households
          .filter(
            (household) =>
              household.lodging_requested === true &&
              household.lodging_nights.includes(night),
          )
          .map((household) => ({
            id: household.id,
            name: household.name,
            people: household.lodging_people ?? 0,
          }));

        return {
          night,
          householdCount: nightHouseholds.length,
          personCount: nightHouseholds.reduce(
            (total, household) => total + household.people,
            0,
          ),
          households: nightHouseholds,
        };
      }),
    [households],
  );

  return {
    authLoading,
    busy,
    dashboard,
    deadlineInput,
    email,
    error,
    filter,
    filteredHouseholds,
    lodgingByNight,
    message,
    password,
    setDeadlineInput,
    setEmail,
    setFilter,
    setPassword,
    signIn,
    signOut,
    saveDeadline,
    stats,
    user,
  };
}
