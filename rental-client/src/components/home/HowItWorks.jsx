import { MessageCircle, Search, Sparkles } from "lucide-react";

import Reveal from "../common/Reveal.jsx";

const steps = [
  [Search, "Search", "Pick an area, a budget and the kind of space you want."],
  [Sparkles, "Compare", "See photos, monthly costs and house rules side by side."],
  [MessageCircle, "Contact", "Call the owner, visit the place and then decide."],
];

// Three steps joined by a dashed line.
const HowItWorks = () => (
  <section className="container-page mt-24 text-center" aria-labelledby="how-title">
    <h2 id="how-title" className="text-3xl font-extrabold">How it works</h2>
    <ol className="relative mt-10 grid gap-10 md:grid-cols-3">
      <li className="absolute inset-x-[16%] top-8 hidden border-t-2 border-dashed border-accent md:block" aria-hidden="true" />
      {steps.map(([Icon, title, text], index) => (
        <li key={title} className="group relative">
          <Reveal delay={index * 150}>
          <span className="mx-auto flex size-16 items-center justify-center rounded-full border-4 border-background bg-primary text-white">
            <Icon className="wiggle size-6" aria-hidden="true" />
          </span>
          <h3 className="mt-4 text-xl font-semibold">{title}</h3>
          <p className="mx-auto mt-1 max-w-xs text-muted">{text}</p>
          </Reveal>
        </li>
      ))}
    </ol>
  </section>
);

export default HowItWorks;
