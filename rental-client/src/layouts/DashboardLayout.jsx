import { useState } from "react";
import { Outlet } from "react-router-dom";
import { X } from "lucide-react";
import Sidebar from "../components/layout/Sidebar.jsx";
import Button from "../components/common/Button.jsx";

// A tab bar on top; on phones it opens as a panel from the left.
const DashboardLayout = () => {
  const [open, setOpen] = useState(false);

  return (
    <div className="container-page py-8">
      <Button variant="secondary" size="sm" className="mb-4 lg:hidden" onClick={() => setOpen(true)}>Dashboard menu</Button>

      {open && (
        <div className="fixed inset-0 z-40 flex bg-black/40 lg:hidden" onClick={() => setOpen(false)}>
          <aside className="slide-in h-full w-64 rounded-r-3xl bg-surface p-4" onClick={(event) => event.stopPropagation()}>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close dashboard menu" className="mb-3 block text-muted">
              <X className="size-5" />
            </button>
            <Sidebar onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <aside className="mb-8 hidden lg:block">
        <div className="card mx-auto w-fit rounded-full p-1.5">
          <Sidebar />
        </div>
      </aside>

      <section className="page-in mx-auto min-w-0 max-w-5xl">
        <Outlet />
      </section>
    </div>
  );
};

export default DashboardLayout;
