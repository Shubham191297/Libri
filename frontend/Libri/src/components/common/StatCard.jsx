
function StatCard({
  icon: Icon,
  label,
  value,
  note,
  tone = "lavender",
}) {
  const tones = {
    lavender: "bg-violet-100 text-violet-600",
    blue: "bg-blue-100 text-blue-600",
    green: "bg-emerald-100 text-emerald-600",
    orange: "bg-orange-100 text-orange-600",
    red: "bg-rose-100 text-rose-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <h3 className="mt-3 text-3xl font-bold text-slate-900">
            {value}
          </h3>
        </div>

        {Icon && (
          <div
            className={`rounded-xl p-3 ${
              tones[tone] || tones.lavender
            }`}
          >
            <Icon size={21} />
          </div>
        )}
      </div>

      {note && (
        <p className="mt-4 text-xs text-slate-500">{note}</p>
      )}
    </div>
  );
}

export default StatCard;
