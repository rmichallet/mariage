"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  onOpened: () => void;
};

export default function WeddingInvitationEnvelope({ onOpened }: Props) {
  const [opening, setOpening] = useState(false);
  const timer = useRef<number | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    document.body.classList.add("invitation-envelope-active");
    buttonRef.current?.focus({ preventScroll: true });
    return () => {
      document.body.classList.remove("invitation-envelope-active");
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  function openInvitation() {
    if (opening) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onOpened();
      return;
    }

    setOpening(true);
    timer.current = window.setTimeout(onOpened, 1700);
  }

  return (
    <div
      className={`wedding-envelope-screen${opening ? " is-opening" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="envelope-heading"
    >
      <div className="wedding-envelope-content">
        <p className="eyebrow">UNE INVITATION POUR VOUS</p>
        <h1 id="envelope-heading">Raïssa & Romain</h1>
        <p className="envelope-date">Samedi 21 août 2027</p>

        <div className="envelope-scene" aria-hidden="true">
          <div className="envelope-letter">
            <span className="envelope-letter-monogram">R <span>&</span> R</span>
            <span className="envelope-letter-rule" />
            <span className="envelope-letter-script">Nous avons hâte de vous retrouver</span>
          </div>
          <div className="envelope-back" />
          <div className="envelope-flap" />
          <div className="envelope-front">
            <span className="envelope-seal">R<span>&</span>R</span>
          </div>
        </div>

        <p className="envelope-instruction">
          Une belle journée se prépare… ouvrez votre invitation.
        </p>
        <button
          className="envelope-open-button"
          ref={buttonRef}
          type="button"
          onClick={openInvitation}
          disabled={opening}
        >
          {opening ? "Votre invitation s’ouvre…" : "Ouvrir mon invitation"}
        </button>
      </div>
    </div>
  );
}
