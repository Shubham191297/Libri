
import { NavLink } from "react-router-dom";
import {
  BookOpen,
  LayoutDashboard,
  Library,
  BookMarked,
  ShoppingBag,
  CreditCard,
  Users,
  LogOut,
  X
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

function Sidebar({ mobileOpen, setMobileOpen }) {
  const { user, logout } = useAuth();

  const links = [
    { name: "Overview", path: "/dashboard", icon: LayoutDashboard },
    { name: "Book catalogue", path: "/books", icon: Library },
    { name: "My borrowed books", path: "/borrowed", icon: BookMarked },
    { name: "Orders", path: "/orders", icon: ShoppingBag },
    { name: "Subscription", path: "/subscriptions", icon: CreditCard }
  ];

  if (user?.role?.toLowerCase() === "librarian") {
    links.push({ name: "Members", path: "/members", icon: Users });
  }

  return (
    <>
      {mobileOpen && (
        <button
          aria-label="Close sidebar"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
        />
      )}

      <aside className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white px-5 py-6 transition-transform duration-300 md:translate-x-0 ${
        mobileOpen ? "translate-x-0" : "-translate-x-full"
      }`}>
        <div className="mb-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <BookOpen size={21} />
            </span>
            <span className="text-xl font-bold tracking-tight text-slate-900">
              Libri
            </span>
          </div>

          <button
            className="text-slate-500 md:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <X size={21} />
          </button>
        </div>

        <p className="mb-3 px-3 text-xs font-semibold tracking-widest text-slate-400">
          WORKSPACE
        </p>

        <nav className="space-y-1">
          {links.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`
              }
            >
              <Icon size={19} />
              {name}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto">
          <NavLink
            to="/subscriptions"
            className="mb-5 block rounded-2xl border border-indigo-100 bg-indigo-50 p-4"
          >
            <BookOpen size={21} className="mb-3 text-indigo-600" />
            <p className="font-semibold text-slate-900">Free reader plan</p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Explore your reading limits and benefits.
            </p>
            <span className="mt-3 block text-xs font-semibold text-indigo-700">
              View plans →
            </span>
          </NavLink>

          <div className="flex items-center gap-3 border-t border-slate-100 pt-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">
                {user?.name || "User"}
              </p>
              <p className="text-xs capitalize text-slate-500">
                {user?.role || "Member"}
              </p>
            </div>

            <button
              onClick={logout}
              title="Logout"
              className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
