import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../common/Button.jsx";
import { CATEGORIES, DISTRICTS } from "../../utils/constants.js";

const Hero = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState({ keyword: "", district: "", category: "" });
  const change = (event) => setSearch({ ...search, [event.target.name]: event.target.value });

  const submit = (event) => {
    event.preventDefault();
    const filled = Object.entries(search).filter(([, value]) => value.trim());
    navigate(`/listing?${new URLSearchParams(filled)}`);
  };

  return (
    <section className="container-page pt-6">
      <div className="page-in stagger rounded-[2.5rem] bg-linear-to-b from-[#bfe3ff] to-[#e3f2ff] px-4 py-14 text-center sm:px-10 sm:py-20">
        <p className="mx-auto w-fit rounded-full bg-surface px-4 py-1 text-sm font-semibold text-primary">Rooms and flats across Bangladesh</p>
        <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-extrabold leading-tight sm:text-6xl">Find your calm corner in a busy city.</h1>
        <p className="mx-auto mt-4 max-w-xl text-lg text-muted">Search by area, choose your kind of space and call the owner directly.</p>

        <form onSubmit={submit} role="search" className="card mx-auto mt-9 grid max-w-4xl gap-2 p-3 md:grid-cols-[1.5fr_1fr_1fr_auto] md:rounded-full">
          <input name="keyword" value={search.keyword} onChange={change} placeholder="Area or keyword, e.g. Mirpur" aria-label="Keyword" className="field" />
          <select name="district" value={search.district} onChange={change} aria-label="District" className="field">
            <option value="">All districts</option>
            {DISTRICTS.map((name) => <option key={name}>{name}</option>)}
          </select>
          <select name="category" value={search.category} onChange={change} aria-label="Category" className="field">
            <option value="">All categories</option>
            {CATEGORIES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
          <Button type="submit">Search</Button>
        </form>
      </div>
    </section>
  );
};

export default Hero;
