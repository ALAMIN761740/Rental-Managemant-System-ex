const Loader = ({ label = "Loading" }) => (
  <div role="status" className="flex min-h-48 flex-col items-center justify-center gap-3 text-muted">
    <span className="h-1 w-40 overflow-hidden rounded bg-line" aria-hidden="true">
      <span className="block h-full w-1/2 animate-pulse bg-primary" />
    </span>
    <span className="text-sm">{label}…</span>
  </div>
);

export default Loader;
