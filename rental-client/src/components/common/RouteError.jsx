import { TriangleAlert } from "lucide-react";
import EmptyState from "./EmptyState.jsx";
import Button from "./Button.jsx";

// Error boundary of the router: shown if a page crashes while rendering.
const RouteError = () => (
  <main className="container-page py-20">
    <EmptyState
      icon={TriangleAlert}
      title="Something went wrong"
      message="This page could not be shown. Reload it, or go back to the home page."
      action={
        <Button onClick={() => window.location.reload()}>Reload page</Button>
      }
    />
  </main>
);

export default RouteError;
