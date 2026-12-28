import { Compass } from "lucide-react";
import EmptyState from "../components/common/EmptyState.jsx";
import Button from "../components/common/Button.jsx";

const NotFound = () => (
  <div className="container-page py-20">
    <EmptyState
      icon={Compass}
      title="404: Page not found"
      message="The page you are looking for does not exist or has moved."
      action={<Button to="/">Back to home</Button>}
    />
  </div>
);

export default NotFound;
