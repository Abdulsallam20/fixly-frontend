import { Link } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { BUTTON_CLASS, PROFESSIONS } from "../utils/constants";

export default function HomePage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="space-y-12">
      <section className="rounded-3xl bg-emerald-700 px-8 py-16 text-white">
        <h1 className="max-w-2xl text-4xl font-bold leading-tight">
          Skilled artisans for every repair in your home.
        </h1>
        <p className="mt-4 max-w-xl text-emerald-100">
          Fixly connects homeowners with trusted plumbers, electricians, carpenters,
          painters and more. Browse profiles and book in minutes.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/artisans"
            className="rounded-lg bg-white px-5 py-3 font-semibold text-emerald-700"
          >
            Find an artisan
          </Link>
          <Link
            to={isAuthenticated ? "/dashboard" : "/register"}
            className="rounded-lg border border-white/60 px-5 py-3 font-semibold"
          >
            {isAuthenticated ? "Go to my dashboard" : "Join Fixly"}
          </Link>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-semibold">Popular trades</h2>
        <div className="flex flex-wrap gap-2">
          {PROFESSIONS.map((profession) => (
            <span
              key={profession}
              className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm"
            >
              {profession}
            </span>
          ))}
        </div>
        <Link to="/artisans" className={`${BUTTON_CLASS} mt-6`}>
          Browse all artisans
        </Link>
      </section>
    </div>
  );
}
