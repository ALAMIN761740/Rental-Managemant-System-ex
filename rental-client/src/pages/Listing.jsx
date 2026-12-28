import { useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import useListings from "../hooks/useListings.js";
import SearchFilters from "../components/listings/SearchFilters.jsx";
import ListingGrid from "../components/listings/ListingGrid.jsx";
import Pagination from "../components/common/Pagination.jsx";
import Button from "../components/common/Button.jsx";

const Listing = () => {
  const [params, setParams] = useSearchParams();
  const { listings, meta, loading, error, reload } = useListings({ ...Object.fromEntries(params), limit: 9 });

  // Any filter change goes back to page 1.
  const changeFilters = useCallback(
    (changes) => {
      // Read the address bar: React's `params` can be one step behind after a quick change.
      const next = new URLSearchParams(window.location.search);
      for (const [name, value] of Object.entries(changes)) {
        if (value) next.set(name, value);
        else next.delete(name);
      }
      next.delete("page");
      setParams(next, { replace: true });
    },
    [setParams]
  );

  const changePage = (page) => {
    const next = new URLSearchParams(params);
    next.set("page", page);
    setParams(next);
  };

  return (
    <div className="container-page page-in py-10">
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-extrabold">Explore spaces</h1>
        <p className="text-muted" aria-live="polite">
          {meta ? `${meta.total} ${meta.total === 1 ? "space" : "spaces"} found` : "Search rooms and flats across Bangladesh"}
        </p>
      </header>

      <div className="space-y-10">
        <aside>
          <SearchFilters params={params} onChange={changeFilters} onReset={() => setParams({})} />
        </aside>
        <div className="min-w-0">
          <ListingGrid
            listings={listings}
            loading={loading}
            error={error}
            onRetry={reload}
            empty={{ title: "No spaces match your search", message: "Try a wider price range, another area, or clear the filters.", action: <Button variant="secondary" onClick={() => setParams({})}>Start over</Button> }}
          />
          {meta && <Pagination page={meta.page} totalPages={meta.totalPages} onChange={changePage} />}
        </div>
      </div>
    </div>
  );
};

export default Listing;
