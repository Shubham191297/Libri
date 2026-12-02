
import { Users, Search, UserPlus } from "lucide-react";
import PageHeading from "../components/common/PageHeading";

function Members() {
  return (
    <div className="space-y-8">
      <PageHeading
        title="Library members"
        description="Manage registered library members and their library accounts."
        action={
          <button
            disabled
            className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white opacity-60"
          >
            <UserPlus size={17} />
            Add member
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total members</p>
          <h3 className="mt-3 text-3xl font-bold text-slate-900">—</h3>
          <p className="mt-2 text-xs text-slate-400">Awaiting backend data</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Active members</p>
          <h3 className="mt-3 text-3xl font-bold text-emerald-600">—</h3>
          <p className="mt-2 text-xs text-slate-400">Awaiting backend data</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Inactive members</p>
          <h3 className="mt-3 text-3xl font-bold text-orange-600">—</h3>
          <p className="mt-2 text-xs text-slate-400">Awaiting backend data</p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Registered members
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              View and manage library accounts.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 sm:w-72">
            <Search size={17} className="text-slate-400" />
            <input
              type="text"
              placeholder="Search members..."
              disabled
              className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
            />
          </div>
        </div>

        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="mb-4 rounded-2xl bg-indigo-50 p-5 text-indigo-600">
            <Users size={34} />
          </div>

          <h3 className="text-lg font-bold text-slate-800">
            No member records yet
          </h3>

          <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
            Registered library members will appear here once the backend is
            connected.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Members;
