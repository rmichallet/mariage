"use client";

import Image from "next/image";
import { useState } from "react";

const photos = [
  {
    src: "/images/gite-1.jpg",
    alt: "Façade en pierre du Domaine de la Plume et son allée",
    caption: "Le Domaine de la Plume",
  },
  {
    src: "/images/gite-2.jpg",
    alt: "Pièce de vie avec cuisine ouverte, salle à manger et escalier en bois",
    caption: "La pièce de vie",
  },
  {
    src: "/images/gite-3.jpg",
    alt: "Salle de bain avec douche à l’italienne et vasque",
    caption: "La salle de bain",
  },
  {
    src: "/images/gite-4.jpg",
    alt: "Chambre avec lit double et salle de bain attenante",
    caption: "Une chambre",
  },
] as const;

export default function AccommodationGallery() {
  const [activePhoto, setActivePhoto] = useState(0);
  const photo = photos[activePhoto];

  function showPrevious() {
    setActivePhoto((current) => (current - 1 + photos.length) % photos.length);
  }

  function showNext() {
    setActivePhoto((current) => (current + 1) % photos.length);
  }

  return (
    <div className="accommodation-gallery" aria-labelledby="accommodation-gallery-heading">
      <div className="accommodation-gallery-heading">
        <p className="eyebrow">LE DOMAINE EN IMAGES</p>
        <h3 id="accommodation-gallery-heading">Quelques aperçus du lieu</h3>
      </div>
      <figure className="accommodation-photo">
        <div className="accommodation-photo-frame" aria-live="polite">
          <Image
            key={photo.src}
            src={photo.src}
            alt={photo.alt}
            fill
            sizes="(max-width: 700px) calc(100vw - 80px), 760px"
          />
        </div>
        <figcaption>{photo.caption}</figcaption>
      </figure>
      <div className="accommodation-gallery-controls">
        <button
          className="gallery-arrow"
          type="button"
          onClick={showPrevious}
          aria-label="Afficher la photo précédente"
        >
          <span aria-hidden="true">‹</span>
        </button>
        <div className="gallery-pagination" aria-label="Choisir une photo">
          {photos.map((item, index) => (
            <button
              className={index === activePhoto ? "gallery-dot active" : "gallery-dot"}
              type="button"
              key={item.src}
              onClick={() => setActivePhoto(index)}
              aria-label={`Afficher la photo ${index + 1} : ${item.caption}`}
              aria-pressed={index === activePhoto}
            />
          ))}
        </div>
        <span className="gallery-count" aria-live="polite">
          {activePhoto + 1} / {photos.length}
        </span>
        <button
          className="gallery-arrow"
          type="button"
          onClick={showNext}
          aria-label="Afficher la photo suivante"
        >
          <span aria-hidden="true">›</span>
        </button>
      </div>
    </div>
  );
}
