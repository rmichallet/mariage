import Image from "next/image";
import type { Formula } from "@/features/guest-rsvp/types";

type ProgramEvent = {
  time: string;
  title: string;
  location: string;
  address?: string;
  illustration: string;
  illustrationAlt: string;
  illustrationWidth?: number;
  illustrationHeight?: number;
  eveningOnly?: boolean;
};

const program: ProgramEvent[] = [
  {
    time: "14:00",
    title: "Cérémonie civile",
    location: "Mairie de l’Étrat",
    address: "175 rue de Verdun",
    illustration: "/images/program-mairie-clean.webp",
    illustrationAlt: "Illustration de la mairie de l’Étrat",
  },
  {
    time: "15:30",
    title: "Cérémonie religieuse",
    location: "Temple protestant de Saint-Étienne",
    address: "21, rue Élisée-Reclus",
    illustration: "/images/program-temple-clean.webp",
    illustrationAlt: "Illustration du temple protestant",
  },
  {
    time: "17:30",
    title: "Séance photo de groupe",
    location: "Retrouvons-nous pour la photo souvenir",
    illustration: "/images/program-camera-clean.webp",
    illustrationAlt: "Illustration d’un appareil photo",
  },
  {
    time: "18:00",
    title: "Vin d’honneur",
    location: "Grammond",
    illustration: "/images/program-glasses-clean.webp",
    illustrationAlt: "Illustration de deux verres levés",
  },
  {
    time: "20:30",
    title: "Repas",
    location: "Salle d’œuvre",
    illustration: "/images/program-table-clean.webp",
    illustrationAlt: "Illustration d’une table dressée",
    eveningOnly: true,
  },
  {
    time: "22:30",
    title: "Soirée dansante",
    location: "Dansons jusqu’au bout de la nuit",
    illustration: "/images/program-dance-full.webp",
    illustrationAlt: "Illustration entière des mariés en train de danser",
    illustrationWidth: 200,
    illustrationHeight: 220,
    eveningOnly: true,
  },
];

function CarIcon() {
  return (
    <g className="journey-car" fill="none" stroke="#4c633c" strokeLinecap="round" strokeLinejoin="round">
      <path
        d="M-34 7l5-13c1-3 4-5 7-5h25c4 0 7 2 9 5l8 13h8c3 0 5 2 5 5v8h-8a8 8 0 0 1-16 0h-27a8 8 0 0 1-16 0h-5v-8c0-3 2-5 5-5h5zm11-12-4 12H3L-2-5h-21zm13 0 5 12h20L8-5h-18z"
        strokeWidth="2.5"
      />
      <circle cx="-27" cy="20" r="6" fill="#fff" strokeWidth="2.5" />
      <circle cx="20" cy="20" r="6" fill="#fff" strokeWidth="2.5" />
      <path d="M-18 2h13M8 2h10" strokeWidth="2" />
      <path d="M-1-18c0-4 3-7 7-7 3 0 6 3 6 6 0 5-6 10-6 10S-1-14-1-18z" fill="#c59d42" stroke="none" />
    </g>
  );
}

function JourneyRoad({ compact }: { compact: boolean }) {
  const desktopHeight = compact ? 704 : 1056;
  const desktopPath = compact
    ? "M300 30 C300 72 230 76 300 88 S370 235 300 264 S230 411 300 440 S370 587 300 616 L300 674"
    : "M300 30 C300 72 230 76 300 88 S370 235 300 264 S230 411 300 440 S370 587 300 616 S230 763 300 792 S370 939 300 968 L300 1026";
  const mobilePath = compact
    ? "M50 30 C50 72 38 76 50 88 S62 235 50 264 S38 411 50 440 S62 587 50 616 L50 674"
    : "M50 30 C50 72 38 76 50 88 S62 235 50 264 S38 411 50 440 S62 587 50 616 S38 763 50 792 S62 939 50 968 L50 1026";

  return (
    <>
      <svg
        className="journey-road journey-road-desktop"
        viewBox={`0 0 600 ${desktopHeight}`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path className="road-line" d={desktopPath} />
        <path className="road-center" d={desktopPath} />
        <path id="journey-route-desktop" d={desktopPath} fill="none" />
        <g>
          <CarIcon />
          <animateMotion
            className="journey-motion"
            dur={compact ? "16s" : "22s"}
            repeatCount="indefinite"
            rotate="auto"
          >
            <mpath href="#journey-route-desktop" />
          </animateMotion>
        </g>
      </svg>
      <svg
        className="journey-road journey-road-mobile"
        viewBox={`0 0 100 ${desktopHeight}`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path className="road-line" d={mobilePath} />
        <path className="road-center" d={mobilePath} />
        <path id="journey-route-mobile" d={mobilePath} fill="none" />
        <g>
          <CarIcon />
          <animateMotion
            className="journey-motion"
            dur="22s"
            repeatCount="indefinite"
            rotate="auto"
          >
            <mpath href="#journey-route-mobile" />
          </animateMotion>
        </g>
      </svg>
    </>
  );
}

export default function WeddingProgram({ formula }: { formula: Formula }) {
  const events = program.filter(
    (event) => !event.eveningOnly || formula === "total",
  );
  const compact = formula === "ceremonies";

  return (
    <section className="program-card" id="programme" aria-labelledby="program-heading">
      <header className="program-heading">
        <p className="eyebrow">SAMEDI 21 AOÛT 2027</p>
        <h2 id="program-heading">Escales, alliances et turbulences</h2>
        <p className="program-intro">
          Attachez vos ceintures, la journée risque d’être mouvementée !
        </p>
      </header>

      <div className={`journey-map${compact ? " compact" : ""}`}>
        <JourneyRoad compact={compact} />
        <ol className={`journey-stops${compact ? " compact" : ""}`}>
          {events.map((event, index) => (
            <li className="journey-stop" key={event.time}>
              <span className="stop-index" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="stop-panel">
                <Image
                  className={`stop-illustration stop-illustration-${index + 1}`}
                  src={event.illustration}
                  alt={event.illustrationAlt}
                  width={event.illustrationWidth ?? 250}
                  height={event.illustrationHeight ?? 180}
                  sizes="(max-width: 600px) 110px, 180px"
                />
                <div className="stop-copy">
                  <time className="timeline-time">{event.time}</time>
                  <h3>{event.title}</h3>
                  <p>{event.location}</p>
                  {event.address && <p className="event-address">{event.address}</p>}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <p className="program-footnote">
        À l’issue de la cérémonie religieuse, nous poursuivrons notre voyage
        avec vous.
      </p>
    </section>
  );
}
