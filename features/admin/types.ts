import type { LodgingNight } from "@/features/guest-rsvp/types";

export type AdminGuest = {
  id: string;
  name: string;
  attending: boolean | null;
  allergies: string | null;
};

export type AdminHousehold = {
  id: string;
  name: string;
  formula: "total" | "ceremonies";
  response_status: "complete" | "pending";
  lodging_requested: boolean | null;
  lodging_people: number | null;
  lodging_nights: LodgingNight[];
  guests: AdminGuest[];
};

export type DashboardPayload = {
  deadline: string | null;
  households: AdminHousehold[];
};

export type HouseholdFilter =
  | "all"
  | "pending"
  | "lodging"
  | "total"
  | "ceremonies";

export type DashboardStats = {
  householdCount: number;
  guestCount: number;
  answeredCount: number;
  presentCount: number;
  lodgingCount: number;
};

export type LodgingNightSummary = {
  night: LodgingNight;
  householdCount: number;
  personCount: number;
  households: Array<{
    id: string;
    name: string;
    people: number;
  }>;
};
