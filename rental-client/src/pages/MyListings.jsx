import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { House } from "lucide-react";
import useListings from "../hooks/useListings.js";
import { deleteListing, getMyListings } from "../services/listing.api.js";
import Button from "../components/common/Button.jsx";
import Badge from "../components/common/Badge.jsx";
import Select from "../components/common/Select.jsx";
import Loader from "../components/common/Loader.jsx";
import ErrorMessage from "../components/common/ErrorMessage.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import Pagination from "../components/common/Pagination.jsx";
import ConfirmDialog from "../components/common/ConfirmDialog.jsx";
import formatCurrency from "../utils/formatCurrency.js";
import { STATUSES, labelOf } from "../utils/constants.js";

const MyListings = () => {
  const location = useLocation();
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState(null); // listing waiting for delete confirmation
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [notice, setNotice] = useState(location.state?.notice || "");

  const { listings, meta, loading, error, reload } = useListings({ page, limit: 8, ...(status && { status }) }, getMyListings);

  const closeDialog = () => {
    setTarget(null);
    setDeleteError("");
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteListing(target._id);
      setNotice("Listing deleted.");
      closeDialog();
      // If this was the last item on the page, step back one page.
      if (listings.length === 1 && page > 1) setPage(page - 1);
      else reload();
    } catch (failure) {
      setDeleteError(failure.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-4xl font-bold">My listings</h1>
        <Select aria-label="Filter by status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} options={STATUSES} placeholder="All statuses" className="w-52" />
      </div>

      {notice && <p role="status" className="mt-4 border-l-4 border-success bg-surface px-4 py-2.5 font-semibold text-success">{notice}</p>}

      <div className="mt-5">
        {loading ? (
          <Loader label="Loading your listings" />
        ) : error ? (
          <ErrorMessage message={error} onRetry={reload} />
        ) : listings.length === 0 ? (
          <EmptyState icon={House} title="Nothing here yet" message={status ? "No listings have this status." : "Add your first space to start receiving calls."} action={<Button to="/dashboard/add-listing">Add listing</Button>} />
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full text-left">
              <thead className="hidden border-b-2 border-text text-sm sm:table-header-group">
                <tr>{["Space", "Rent", "Status", "Actions"].map((head) => <th key={head} className="p-3">{head}</th>)}</tr>
              </thead>
              <tbody className="block divide-y divide-line sm:table-row-group">
                {listings.map((listing) => (
                  <tr key={listing._id} className="flex flex-wrap items-center transition-colors hover:bg-surface-2 sm:table-row">
                    <td className="w-full p-3 sm:w-auto">
                      <Link to={`/listing/${listing._id}`} className="font-bold hover:text-primary">{listing.title}</Link>
                      <p className="text-sm text-muted">{listing.location.area}, {listing.location.district} · {listing.views} views</p>
                    </td>
                    <td className="p-3 whitespace-nowrap">{formatCurrency(listing.price)}/{listing.rentUnit}</td>
                    <td className="p-3 whitespace-nowrap"><Badge tone={STATUSES.find((item) => item.value === listing.status)?.tone}>{labelOf(STATUSES, listing.status)}</Badge></td>
                    <td className="p-3 whitespace-nowrap">
                      <Button to={`/dashboard/edit/${listing._id}`} variant="ghost" size="sm" aria-label={`Edit ${listing.title}`}>Edit</Button>
                      <Button variant="ghost" size="sm" onClick={() => setTarget(listing)} aria-label={`Delete ${listing.title}`} className="!text-danger">Delete</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {meta && !loading && <Pagination page={meta.page} totalPages={meta.totalPages} onChange={setPage} />}

      <ConfirmDialog
        open={Boolean(target)}
        title="Delete this listing?"
        message={`"${target?.title}" and its photos will be removed permanently.`}
        confirmLabel="Delete"
        loading={deleting}
        error={deleteError}
        onConfirm={confirmDelete}
        onCancel={closeDialog}
      />
    </>
  );
};

export default MyListings;
