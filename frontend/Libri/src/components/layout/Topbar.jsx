
import { Menu, Bell } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function Topbar({ onMenuClick }) {
  const location = useLocation();
  const { user } = useAuth();

  const titles = {
    "/dashboard": "Overview",
    "/books": "Book catalogue",
    "/borrowed": "My borrowed books",
    "/orders": "Orders",
    "/subscriptions": "Subscription",
    "/members": "Members"
  };

  return (
    <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-slate-200 bg-white/90 px-5 backdrop-blur-md sm:px-8">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
        >
          <Menu size={21} />
        </button>

        <div>
          <p className="text-xs text-slate-400">Workspace /</p>
          <h2 className="text-sm font-semibold text-slate-800">
            {titles[location.pathname] || "Overview"}
          </h2>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100">
          <Bell size={19} />
        </button>

        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
          {user?.name?.charAt(0).toUpperCase() || "U"}
        </div>
      </div>
    </header>
  );
}

export default Topbar;
