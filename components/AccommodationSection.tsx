import AccommodationGallery from "./AccommodationGallery";

const venueListingUrl =
  "https://www.tripadvisor.co.uk/Hotel_Review-g10497366-d23784028-Reviews-Le_Domaine_De_La_Plume-La_Gimond_Loire_Auvergne_Rhone_Alpes.html";
const venueMapUrl =
  "https://www.google.com/maps/place/Le+Domaine+de+la+Plume/@45.5513285,4.4192952,17z/data=!3m1!4b1!4m9!3m8!1s0x47f4553d18cc6791:0xa5cddb77dabbda51!5m2!4m1!1i2!8m2!3d45.5513248!4d4.4218701!16s%2Fg%2F11q3vxzczp";
const venueMapEmbedUrl =
  "https://www.google.com/maps?q=45.5513248,4.4218701&z=15&output=embed";

export default function AccommodationSection() {
  return (
    <section className="accommodation-card" id="hebergement" aria-labelledby="accommodation-heading">
      <div className="accommodation-copy">
        <p className="eyebrow">POUR PROLONGER LA FÊTE</p>
        <h2 id="accommodation-heading">Un hébergement au Domaine de la Plume</h2>
        <p>
          Un hébergement sera proposé aux invités conviés au repas du soir, au
          Domaine de la Plume, à La Gimond.
        </p>
        <div className="accommodation-links">
          <a className="accommodation-link" href="#rsvp-heading">
            Indiquer votre souhait dans le RSVP
          </a>
          <a
            className="accommodation-link"
            href={venueListingUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Découvrir le domaine et ses photos sur TripAdvisor
          </a>
        </div>
      </div>
      <p className="accommodation-note">
        <strong>Dans la limite des places disponibles.</strong> Nous répartirons
        les hébergements après réception des réponses et vous confirmerons
        l’attribution individuellement.
      </p>
      <AccommodationGallery />
      <div className="accommodation-map">
        <div className="accommodation-map-heading">
          <h3>Où se trouve le domaine ?</h3>
          <a
            className="accommodation-link"
            href={venueMapUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Ouvrir l’itinéraire dans Google Maps
          </a>
        </div>
        <iframe
          className="accommodation-map-frame"
          src={venueMapEmbedUrl}
          title="Carte Google Maps du Domaine de la Plume à La Gimond"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
    </section>
  );
}
