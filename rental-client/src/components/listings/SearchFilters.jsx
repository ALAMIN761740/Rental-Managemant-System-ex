import { useEffect, useState } from "react";
import useDebounce from "../../hooks/useDebounce.js";
import Input from "../common/Input.jsx";
import Select from "../common/Select.jsx";
import Button from "../common/Button.jsx";
import { CATEGORIES, DISTRICTS, PUBLIC_STATUSES, SORT_OPTIONS } from "../../utils/constants.js";

const TYPED_FIELDS = ["keyword", "area", "minPrice", "maxPrice"];

// The page URL holds the filters. Typed values are written to it after a short pause.
const SearchFilters = ({ params, onChange, onReset }) => {
  const fromUrl = JSON.stringify(Object.fromEntries(TYPED_FIELDS.map((name) => [name, params.get(name) || ""])));
  const [draft, setDraft] = useState(fromUrl);
  const [lastUrl, setLastUrl] = useState(fromUrl);

  // If the URL changes (back button, reset), show the new values in the inputs.
  if (fromUrl !== lastUrl) {
    setLastUrl(fromUrl);
    setDraft(fromUrl);
  }

  const debounced = useDebounce(draft);
  useEffect(() => {
    if (debounced === draft && debounced !== fromUrl) onChange(JSON.parse(debounced));
  }, [debounced, draft, fromUrl, onChange]);

  const values = JSON.parse(draft);
  const type = (event) => setDraft(JSON.stringify({ ...values, [event.target.name]: event.target.value }));
  // A dropdown sends only its own value, so old typed text can never come back.
  const choose = (event) => onChange({ [event.target.name]: event.target.value });
  const reset = () => {
    setDraft(JSON.stringify(Object.fromEntries(TYPED_FIELDS.map((name) => [name, ""]))));
    onReset();
  };

  return (
    <form role="search" onSubmit={(event) => event.preventDefault()} className="card grid items-end gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
      <Input label="Keyword" name="keyword" value={values.keyword} onChange={type} placeholder="Title, area, address" />
      <Select label="Category" name="category" value={params.get("category") || ""} onChange={choose} options={CATEGORIES} placeholder="All categories" />
      <Select label="Availability" name="status" value={params.get("status") || ""} onChange={choose} options={PUBLIC_STATUSES} placeholder="Any status" />
      <Select label="District" name="district" value={params.get("district") || ""} onChange={choose} options={DISTRICTS.map((name) => ({ value: name, label: name }))} placeholder="All districts" />
      <Input label="Area" name="area" value={values.area} onChange={type} placeholder="e.g. Mirpur" />
      <div className="grid grid-cols-2 gap-2">
        <Input label="Min ৳" name="minPrice" type="number" min="0" value={values.minPrice} onChange={type} />
        <Input label="Max ৳" name="maxPrice" type="number" min="0" value={values.maxPrice} onChange={type} />
      </div>
      <Select label="Sort by" name="sort" value={params.get("sort") || "newest"} onChange={choose} options={SORT_OPTIONS} />
      <Button variant="secondary" size="sm" onClick={reset} className="self-end py-2.5">Clear all filters</Button>
    </form>
  );
};

export default SearchFilters;
