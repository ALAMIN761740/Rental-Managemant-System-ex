import { SearchX } from "lucide-react";

const EmptyState = ({ icon: Icon = SearchX, title, message, action }) => (
  <div className="border-y-2 border-dashed border-line px-4 py-12">
    <Icon className="size-8 text-primary" aria-hidden="true" />
    <h3 className="mt-3 text-2xl font-bold">{title}</h3>
    <p className="mt-1 max-w-md text-muted">{message}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export default EmptyState;
