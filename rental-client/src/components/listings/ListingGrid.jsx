import ListingCard from "./ListingCard.jsx";
import Reveal from "../common/Reveal.jsx";
import Loader from "../common/Loader.jsx";
import ErrorMessage from "../common/ErrorMessage.jsx";
import EmptyState from "../common/EmptyState.jsx";

// Handles the four possible states of a list: loading, error, empty and data.
const ListingGrid = ({ listings, loading, error, onRetry, empty }) => {
  if (loading) return <Loader label="Loading listings" />;
  if (error) return <ErrorMessage message={error} onRetry={onRetry} />;
  if (!listings.length) return <EmptyState {...empty} />;

  return (
    <div className="grid gap-6 sm:grid-cols-[repeat(auto-fill,minmax(16rem,1fr))]">
      {listings.map((listing, index) => (
        <Reveal key={listing._id} delay={(index % 4) * 90}>
          <ListingCard listing={listing} />
        </Reveal>
      ))}
    </div>
  );
};

export default ListingGrid;
