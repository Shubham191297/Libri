
import {
  BookOpen,
  CalendarClock,
  ShoppingBag,
  Wallet,
  ArrowRight,
} from "lucide-react";

import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PageHeading from "../components/common/PageHeading";

function Dashboard() {
  const { user } = useAuth();

  const stats = [
    {
      label: "Currently borrowed",
      value: "0",
      note: "Books in your possession",
      icon: BookOpen,
      color: "bg-violet-100 text-violet-600",
    },
    {
      label: "Due soon",
      value: "0",
      note: "Upcoming return deadlines",
      icon: CalendarClock,
      color: "bg-orange-100 text-orange-600",
    },
    {
      label: "Recent orders",
      value: "0",
      note: "Your purchase activity",
      icon: ShoppingBag,
      color: "bg-emerald-100 text-emerald-600",
    },
    {
      label: "Outstanding fines",
      value: "₹0",
      note: "Pending late fees",
      icon: Wallet,
      color: "bg-blue-100 text-blue-600",
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeading
        title={`Welcome back, ${user?.name || "Reader"}!`}
        description="Discover, borrow and manage your reading journey."
        action={
          <Link
            to="/books"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Explore books <ArrowRight size={17} />
          </Link>
        }
      />

      {/* Welcome Banner */}
      <section className="rounded-2xl bg-gradient-to-r from-indigo-700 to-violet-600 p-8 text-white">
        <p className="mb-3 text-xs font-semibold tracking-widest text-indigo-200">
          LIBRI ONLINE LIBRARY
        </p>

        <h2 className="text-3xl font-bold">
          Your next great read awaits.
        </h2>

        <p className="mt-3 max-w-xl text-sm leading-7 text-indigo-100">
          Explore a diverse collection of books, discover new
          favourites and enjoy a seamless digital library experience.
        </p>

        <Link
          to="/books"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
        >
          Browse catalogue <ArrowRight size={17} />
        </Link>
      </section>

      {/* Activity Overview */}
      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold text-slate-800">
            Your activity
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            An overview of your library activity
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">
                      {stat.label}
                    </p>
                    <h3 className="mt-3 text-3xl font-bold text-slate-900">
                      {stat.value}
                    </h3>
                  </div>

                  <div className={`rounded-xl p-3 ${stat.color}`}>
                    <Icon size={23} />
                  </div>
                </div>

                <p className="mt-4 text-xs text-slate-500">
                  {stat.note}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
