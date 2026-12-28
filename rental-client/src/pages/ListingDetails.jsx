import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Phone, SearchX } from "lucide-react";
import useAuth from "../hooks/useAuth.js";
import useListings from "../hooks/useListings.js";
import { getListing } from "../services/listing.api.js";
import ListingGallery from "../components/listings/ListingGallery.jsx";
import ListingCard from "../components/listings/ListingCard.jsx";
import Badge from "../components/common/Badge.jsx";
import Button from "../components/common/Button.jsx";
import Loader from "../components/common/Loader.jsx";
import ErrorMessage from "../components/common/ErrorMessage.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import formatCurrency from "../utils/formatCurrency.js";
import formatDate from "../utils/formatDate.js";
import { CATEGORIES, STATUSES, capitalize, labelOf } from "../utils/constants.js";

const RelatedListings = ({ listing }) => {
  const { listings } = useListings({ category: listing.category, status: "available", limit: 3 });
  const related = listings.filter((item) => item._id !== listing._id).slice(0, 2);
  if (!related.length) return null;

  return (
    <section className="mt-16">
      <h2 className="mb-5 text-center text-2xl font-extrabold">Similar spaces</h2>
      <div className="mx-auto grid max-w-2xl gap-6 sm:grid-cols-2">
        {related.map((item) => <ListingCard key={item._id} listing={item} />)}
      </div>
    </section>
  );
};

const Details = ({ id }) => {
  const { user } = useAuth();
  const [state, setState] = useState({ listing: null, error: null });
  const [attempt, setAttempt] = useState(0);
  const [showPhone, setShowPhone] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    getListing(id, controller.signal)
      .then((listing) => setState({ listing, error: null }))
      .catch((error) => !controller.signal.aborted && setState({ listing: null, error }));
    return () => controller.abort();
  }, [id, attempt]);

  const { listing, error } = state;

  // 400 = badly formed id, 404 = no such listing. Both mean "not found".
  if (error && [400, 404].includes(error.status)) {
    return (
      <div className="container-page py-16">
        <EmptyState icon={SearchX} title="Listing not found" message="It may have been removed or the link is wrong." action={<Button to="/listing">Explore listings</Button>} />
      </div>
    );
  }
  if (error) {
    return (
      <div className="container-page py-16">
        <ErrorMessage message={error.message} onRetry={() => { setState({ listing: null, error: null }); setAttempt(attempt + 1); }} />
      </div>
    );
  }
  if (!listing) return <Loader label="Loading listing" />;

  const { owner, location } = listing;
  const status = STATUSES.find((item) => item.value === listing.status);
  const specs = [
    ["Capacity", `${listing.capacity} person`],
    ["Bedrooms", listing.bedrooms],
    ["Bathrooms", listing.bathrooms],
    ["Size", listing.size ? `${listing.size} sq ft` : "Not given"],
    ["Service charge", formatCurrency(listing.serviceCharge)],
    ["Utility charge", formatCurrency(listing.utilityCharge)],
  ];

  return (
    <div className="container-page page-in py-8">
      <header className="mb-6">
        <div className="flex flex-wrap items-center gap-4">
          <p className="eyebrow">{labelOf(CATEGORIES, listing.category)}</p>
          <Badge tone={status?.tone}>{status?.label}</Badge>
        </div>
        <h1 className="mt-1 text-4xl font-bold break-words sm:text-5xl">{listing.title}</h1>
        <p className="mt-2 text-lg text-muted">{[location.address, location.area, location.district].filter(Boolean).join(", ")}</p>
      </header>

      <ListingGallery photos={listing.photos} title={listing.title} />

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_20rem]">
        <aside className="lg:order-last">
          <div className="card sticky top-24 p-6">
            <p className="font-display text-4xl font-extrabold text-primary">
              {formatCurrency(listing.price)}
              <span className="font-sans text-base font-normal text-muted"> /{listing.rentUnit}</span>
            </p>
            <p className="mt-1 text-sm text-muted">Posted {formatDate(listing.createdAt)} · {listing.views} {listing.views === 1 ? "view" : "views"}</p>
            <div className="my-5 flex items-center gap-3 border-y border-line py-4">
              {owner?.avatar?.url ? (
                <img src={owner.avatar.url} alt="" className="size-12 rounded-full object-cover" />
              ) : (
                <span className="flex size-12 items-center justify-center rounded-full bg-primary font-display text-xl text-white" aria-hidden="true">
                  {owner?.fullName?.charAt(0)}
                </span>
              )}
              <div>
                <p className="font-bold">{owner?.fullName || "Owner"}</p>
                <p className="text-sm text-muted">{capitalize(owner?.profession)}</p>
              </div>
            </div>

            {user?._id === owner?._id ? (
              <Button to={`/dashboard/edit/${listing._id}`} className="w-full">Edit your listing</Button>
            ) : showPhone ? (
              <a href={`tel:${listing.contactPhone}`} className="flex items-center justify-center gap-2 rounded-full bg-accent px-4 py-3 font-bold text-text">
                <Phone className="size-4" aria-hidden="true" /> Call {listing.contactPhone}
              </a>
            ) : (
              <Button className="w-full" size="lg" onClick={() => setShowPhone(true)}>Show contact number</Button>
            )}
            <p className="mt-3 text-sm text-muted">See the space in person before paying any advance.</p>
          </div>
        </aside>

        <div className="card min-w-0 p-6 sm:p-8">
          <h2 className="text-2xl font-bold">About this space</h2>
          <p className="mt-2 whitespace-pre-line break-words text-lg text-muted">{listing.description}</p>

          <h2 className="mt-10 text-2xl font-bold">The facts</h2>
          <dl className="mt-3 divide-y divide-line border-y border-line">
            {specs.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 py-2.5">
                <dt className="text-muted">{label}</dt>
                <dd className="font-bold">{value}</dd>
              </div>
            ))}
          </dl>

          {listing.amenities.length > 0 && (
            <>
              <h2 className="mt-10 text-2xl font-bold">Amenities</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {listing.amenities.map((amenity) => <li key={amenity} className="rounded-full bg-surface-2 px-4 py-1 font-semibold">{amenity}</li>)}
              </ul>
            </>
          )}

          {listing.houseRules && (
            <>
              <h2 className="mt-10 text-2xl font-bold">House rules</h2>
              <p className="mt-2 whitespace-pre-line border-l-4 border-accent pl-4 text-muted">{listing.houseRules}</p>
            </>
          )}
        </div>
      </div>

      <RelatedListings listing={listing} />
    </div>
  );
};

const ListingDetails = () => {
  const { id } = useParams();
  // key: opening another listing starts with fresh state.
  return <Details key={id} id={id} />;
};

export default ListingDetails;
