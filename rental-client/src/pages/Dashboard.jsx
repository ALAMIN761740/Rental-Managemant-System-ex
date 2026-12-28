import { Link } from "react-router-dom";
import { House } from "lucide-react";
import useAuth from "../hooks/useAuth.js";
import useListings from "../hooks/useListings.js";
import { getMyListings } from "../services/listing.api.js";
import Button from "../components/common/Button.jsx";
import Badge from "../components/common/Badge.jsx";
import Loader from "../components/common/Loader.jsx";
import ErrorMessage from "../components/common/ErrorMessage.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import formatCurrency from "../utils/formatCurrency.js";
import formatDate from "../utils/formatDate.js";
import { STATUSES, labelOf } from "../utils/constants.js";

const Dashboard = () => {
  const { user } = useAuth();
  const { listings, meta, loading, error, reload } = useListings({ limit: 5 }, getMyListings);

  const stats = meta && [
    ["Total listings", meta.stats.total],
    ["Available", meta.stats.available],
    ["Rented", meta.stats.rented],
  ];

  return (
    <>
      <p className="eyebrow">Your desk</p>
      <h1 className="text-4xl font-bold">Hello, {user.fullName.split(" ")[0]}</h1>

      {loading && <Loader label="Loading your dashboard" />}
      {error && <ErrorMessage message={error} onRetry={reload} className="mt-6" />}

      {stats && !loading && (
        <>
          <dl className="card mt-6 grid grid-cols-3 divide-x divide-line">
            {stats.map(([label, value]) => (
              <div key={label} className="p-4 text-center transition duration-300 hover:-translate-y-1 hover:bg-surface-2 sm:p-6">
                <dd className="font-display text-4xl font-bold text-primary sm:text-5xl">{value}</dd>
                <dt className="text-sm text-muted">{label}</dt>
              </div>
            ))}
          </dl>

          <div className="mt-10 mb-3 flex items-center justify-between gap-3 border-b-2 border-text pb-2">
            <h2 className="text-2xl font-bold">Recent listings</h2>
            <Button to="/dashboard/add-listing" size="sm">Add listing</Button>
          </div>
          {listings.length === 0 ? (
            <EmptyState icon={House} title="You have no listings yet" message="Add your first space and it will show up here." />
          ) : (
            <ol className="divide-y divide-line">
              {listings.map((listing) => (
                <li key={listing._id} className="flex flex-wrap items-baseline justify-between gap-2 py-3 transition-all hover:bg-surface-2 hover:px-3">
                  <div className="min-w-0">
                    <Link to={`/listing/${listing._id}`} className="font-display text-lg hover:text-primary">{listing.title}</Link>
                    <p className="text-sm text-muted">{formatCurrency(listing.price)} · {formatDate(listing.createdAt)}</p>
                  </div>
                  <Badge tone={STATUSES.find((item) => item.value === listing.status)?.tone}>{labelOf(STATUSES, listing.status)}</Badge>
                </li>
              ))}
            </ol>
          )}
        </>
      )}
    </>
  );
};

export default Dashboard;
