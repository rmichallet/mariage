"use client";

import { useEffect, useState } from "react";
import WeddingInvitationEnvelope from "./WeddingInvitationEnvelope";
import GuestRsvpTemplate from "./GuestRsvpTemplate";
import { useGuestRsvp } from "@/features/guest-rsvp/useGuestRsvp";

export default function GuestRsvp({ token }: { token: string | null }) {
  const rsvp = useGuestRsvp(token);
  const [showEnvelope, setShowEnvelope] = useState(Boolean(token));

  useEffect(() => {
    setShowEnvelope(Boolean(token));
  }, [token]);

  return (
    <>
      <GuestRsvpTemplate {...rsvp} />
      {showEnvelope && (
        <WeddingInvitationEnvelope onOpened={() => setShowEnvelope(false)} />
      )}
    </>
  );
}
