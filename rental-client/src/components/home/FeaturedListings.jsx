import { Link } from "react-router-dom";
import { House } from "lucide-react";
import useListings from "../../hooks/useListings.js";
import ListingGrid from "../listings/ListingGrid.jsx";
import Button from "../common/Button.jsx";

// The six newest available listings, loaded from the API.
const FeaturedListings = () => {
  const { listings, loading, error, reload } = useListings({ status: "available", limit: 6 });

  return (
    <section className="container-page mt-20" aria-labelledby="featured-title">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 id="featured-title" className="text-3xl font-extrabold">Newly added</h2>
        <Link to="/listing" className="rounded-full bg-surface px-4 py-2 text-sm font-semibold text-primary">View all</Link>
      </div>
      <ListingGrid
        listings={listings}
        loading={loading}
        error={error}
        onRetry={reload}
        empty={{ icon: House, title: "No spaces posted yet", message: "Be the first to post a room or flat.", action: <Button to="/dashboard/add-listing">Post a space</Button> }}
      />
    </section>
  );
};

export default FeaturedListings;
