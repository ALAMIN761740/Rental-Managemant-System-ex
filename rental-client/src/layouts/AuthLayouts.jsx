import { Outlet } from "react-router-dom";
import { KeyRound } from "lucide-react";

const AuthLayouts = () => (
  <div className="page-in relative isolate px-4 py-12">
    <div className="float absolute top-6 left-[8%] -z-10 size-56 rounded-full bg-line" aria-hidden="true" />
    <div className="float absolute [animation-delay:-3s] right-[10%] bottom-0 -z-10 size-72 rounded-full bg-surface-2" aria-hidden="true" />
    <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-primary text-white" aria-hidden="true">
      <KeyRound className="size-6" />
    </span>
    <div className="card mx-auto w-full max-w-lg p-7 sm:p-10">
      <Outlet />
    </div>
  </div>
);

export default AuthLayouts;
