import { Link } from "react-router-dom";
import { Cloud } from "lucide-react";

const Logo = () => (
  <Link to="/" className="group flex items-center gap-2 font-display text-xl font-extrabold">
    <span className="flex size-9 items-center justify-center rounded-full bg-primary text-white">
      <Cloud className="wiggle size-5" aria-hidden="true" />
    </span>
    RentSpace
  </Link>
);

export default Logo;
