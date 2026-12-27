"use client";

import AdminDashboardTemplate from "./AdminDashboardTemplate";
import AdminLoginTemplate from "./AdminLoginTemplate";
import { useAdminDashboard } from "@/features/admin/useAdminDashboard";

export default function AdminDashboard() {
  const dashboard = useAdminDashboard();

  if (dashboard.authLoading) {
    return (
      <main className="admin-shell">
        <p className="status-text">Vérification de la session organisateur…</p>
      </main>
    );
  }

  if (!dashboard.user) {
    return (
      <AdminLoginTemplate
        email={dashboard.email}
        password={dashboard.password}
        busy={dashboard.busy}
        error={dashboard.error}
        setEmail={dashboard.setEmail}
        setPassword={dashboard.setPassword}
        onSubmit={dashboard.signIn}
      />
    );
  }

  return (
    <AdminDashboardTemplate
      households={dashboard.dashboard?.households ?? []}
      filteredHouseholds={dashboard.filteredHouseholds}
      lodgingByNight={dashboard.lodgingByNight}
      filter={dashboard.filter}
      deadlineInput={dashboard.deadlineInput}
      busy={dashboard.busy}
      error={dashboard.error}
      message={dashboard.message}
      stats={dashboard.stats}
      setFilter={dashboard.setFilter}
      setDeadlineInput={dashboard.setDeadlineInput}
      saveDeadline={dashboard.saveDeadline}
      signOut={dashboard.signOut}
    />
  );
}
