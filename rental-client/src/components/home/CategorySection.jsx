import { Link } from "react-router-dom";
import { Armchair, Bed, Building, DoorClosed, Landmark, Shapes, Store, UsersRound } from "lucide-react";
import Reveal from "../common/Reveal.jsx";
import { CATEGORIES } from "../../utils/constants.js";

const icons = {
  "bachelor-room": Bed,
  sublet: DoorClosed,
  "shared-room": UsersRound,
  "family-apartment": Building,
  hostel: Landmark,
  "office-space": Store,
  "studio-apartment": Armchair,
  other: Shapes,
};

// Round icon buttons in one wrapping row.
const CategorySection = () => (
  <section className="container-page mt-14 text-center" aria-labelledby="categories-title">
    <h2 id="categories-title" className="text-3xl font-extrabold">What are you looking for?</h2>
    <ul className="mt-7 flex flex-wrap justify-center gap-x-6 gap-y-5">
      {CATEGORIES.map(({ value, label }, index) => {
        const Icon = icons[value];
        return (
          <li key={value} className="w-28">
            <Reveal delay={index * 60}>
            <Link to={`/listing?category=${value}`} className="group flex flex-col items-center gap-2 text-sm font-semibold">
              <span className="card flex size-20 items-center justify-center rounded-full text-primary transition duration-300 group-hover:-translate-y-2 group-hover:scale-110 group-hover:bg-primary group-hover:text-white">
                <Icon className="wiggle size-8" aria-hidden="true" />
              </span>
              {label}
            </Link>
            </Reveal>
          </li>
        );
      })}
    </ul>
  </section>
);

export default CategorySection;
