import { CircleCheck } from "lucide-react";
import Button from "../common/Button.jsx";

import Reveal from "../common/Reveal.jsx";

const reasons = ["District and area filters", "Charges listed separately", "A photo on every listing", "Direct contact with the poster"];

const WhyChoose = () => (
  <section className="container-page mt-24" aria-labelledby="why-title">
    <Reveal>
    <div className="rounded-[2.5rem] bg-primary px-6 py-12 text-center text-white sm:px-12">
      <h2 id="why-title" className="text-3xl font-extrabold">Have a room to rent out?</h2>
      <p className="mx-auto mt-2 max-w-md text-white/90">Add a few photos and let the right tenant call you.</p>
      <ul className="mt-7 flex flex-wrap justify-center gap-3">
        {reasons.map((reason) => (
          <li key={reason} className="flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold transition hover:-translate-y-1 hover:bg-white/30">
            <CircleCheck className="size-4" aria-hidden="true" /> {reason}
          </li>
        ))}
      </ul>
      <Button to="/dashboard/add-listing" variant="secondary" size="lg" className="mt-8">Add your space</Button>
    </div>
    </Reveal>
  </section>
);

export default WhyChoose;
