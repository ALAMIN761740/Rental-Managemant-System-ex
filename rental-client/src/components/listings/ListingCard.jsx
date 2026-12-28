import { Link } from "react-router-dom";
import { ImageOff, MapPin } from "lucide-react";
import Badge from "../common/Badge.jsx";
import formatCurrency from "../../utils/formatCurrency.js";
import { CATEGORIES, STATUSES, labelOf } from "../../utils/constants.js";

// A soft rounded card with the price floating on the photo.
const ListingCard = ({ listing }) => {
  const { _id, title, category, status, price, rentUnit, location, photos, bedrooms, bathrooms, capacity } = listing;
  const tone = STATUSES.find((item) => item.value === status)?.tone;

  return (
    <article className="card group flex h-full flex-col p-2.5 transition duration-300 hover:-translate-y-2 hover:shadow-[0_20px_45px_rgb(22_104_197/0.22)]">
      <Link to={`/listing/${_id}`} viewTransition className="relative block aspect-4/3 overflow-hidden rounded-2xl bg-surface-2" tabIndex={-1} aria-hidden="true">
        {photos[0] ? (
          <img src={photos[0].url} alt="" loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-110" />
        ) : (
          <ImageOff className="absolute inset-0 m-auto size-8 text-muted" />
        )}
        <span className="absolute bottom-2 left-2 rounded-full bg-surface px-3 py-1 font-display font-extrabold text-primary">
          {formatCurrency(price)}<span className="font-sans text-xs font-medium text-muted">/{rentUnit}</span>
        </span>
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5 px-2 pt-3 pb-1">
        <div className="flex items-center justify-between gap-2">
          <p className="eyebrow">{labelOf(CATEGORIES, category)}</p>
          <Badge tone={tone}>{labelOf(STATUSES, status)}</Badge>
        </div>
        <h3 className="line-clamp-2 text-lg font-semibold leading-snug">{title}</h3>
        <p className="flex items-center gap-1 text-sm text-muted"><MapPin className="size-4" aria-hidden="true" />{location.area}, {location.district}</p>
        <p className="text-sm text-muted">{bedrooms} bed · {bathrooms} bath · {capacity} person</p>
        <Link to={`/listing/${_id}`} viewTransition aria-label={`View details: ${title}`} className="mt-auto rounded-full bg-surface-2 py-2 text-center text-sm font-semibold text-primary hover:bg-primary hover:text-white">See details</Link>
      </div>
    </article>
  );
};

export default ListingCard;
