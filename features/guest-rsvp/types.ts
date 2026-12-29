export type Formula = "total" | "ceremonies";
export type LodgingNight = "friday_saturday" | "saturday_sunday";

export type GuestSuggestion = {
  guest_id: string;
  guest_name: string;
  household_name: string;
};

export type Guest = {
  id: string;
  name: string;
  attending: boolean | null;
  allergies: string | null;
};

export type Household = {
  id: string;
  name: string;
  formula: Formula;
  lodging_requested: boolean | null;
  lodging_people: number | null;
  lodging_nights: LodgingNight[];
  deadline: string | null;
  guests: Guest[];
};
