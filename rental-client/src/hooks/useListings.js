import { useEffect, useState } from "react";
import { getListings } from "../services/listing.api.js";

/**
 * Loads a page of listings.
 * params  : search, filter, sort and page values sent to the API
 * fetcher : which API to call (public listings by default, or "my listings")
 */
const useListings = (params = {}, fetcher = getListings) => {
  const [reloadCount, setReloadCount] = useState(0);
  const [result, setResult] = useState({ key: "", items: [], meta: null, error: "" });
  const paramsKey = JSON.stringify(params);
  const key = `${paramsKey}|${reloadCount}`;

  useEffect(() => {
    // Cancel the old request when the search changes, so old results never win.
    const controller = new AbortController();
    fetcher(JSON.parse(paramsKey), controller.signal)
      .then(({ items, meta }) => setResult({ key, items, meta, error: "" }))
      .catch((failure) => {
        if (!controller.signal.aborted) setResult({ key, items: [], meta: null, error: failure.message });
      });
    return () => controller.abort();
  }, [key, paramsKey, fetcher]);

  const loading = result.key !== key;

  return {
    listings: result.items,
    meta: result.meta,
    error: loading ? "" : result.error,
    loading,
    reload: () => setReloadCount((count) => count + 1),
  };
};

export default useListings;
