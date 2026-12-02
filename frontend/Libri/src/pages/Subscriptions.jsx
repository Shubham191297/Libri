
import { Check, Crown, BookOpen } from "lucide-react";
import PageHeading from "../components/common/PageHeading";

const plans = [
  {
    name: "Free",
    price: 0,
    limit: 1,
    description: "Get started with your reading journey.",
    features: ["Borrow 1 book at a time", "Access book catalogue"],
    color: "border-slate-200",
  },
  {
    name: "Basic",
    price: 99,
    limit: 3,
    description: "Perfect for occasional readers.",
    features: ["Borrow 3 books at a time", "Access book catalogue"],
    color: "border-slate-200",
  },
  {
    name: "Premium",
    price: 199,
    limit: 5,
    description: "For readers who love exploring.",
    features: ["Borrow 5 books at a time", "Access book catalogue"],
    color: "border-indigo-500",
    popular: true,
  },
  {
    name: "Pro",
    price: 299,
    limit: 10,
    description: "The ultimate reading experience.",
    features: ["Borrow 10 books at a time", "Access book catalogue"],
    color: "border-slate-200",
  },
];

function Subscriptions() {
  return (
    <div className="space-y-8">
      <PageHeading
        title="Membership plans"
        description="Choose a plan based on your reading habits."
      />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`relative flex flex-col rounded-2xl border-2 ${plan.color} bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg`}
          >
            {plan.popular && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-indigo-600 px-4 py-1 text-xs font-semibold text-white">
                Most Popular
              </span>
            )}

            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-800">
                {plan.name}
              </h2>

              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                {plan.popular ? (
                  <Crown size={22} />
                ) : (
                  <BookOpen size={22} />
                )}
              </div>
            </div>

            <p className="min-h-10 text-sm text-slate-500">
              {plan.description}
            </p>

            <div className="my-6">
              <span className="text-4xl font-bold text-slate-900">
                ₹{plan.price}
              </span>
              <span className="text-sm text-slate-500"> / month</span>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-800">
                {plan.limit} active borrowed {plan.limit === 1 ? "book" : "books"}
              </p>
            </div>

            <div className="my-6 flex-1 space-y-4">
              {plan.features.map((feature) => (
                <div key={feature} className="flex items-center gap-3">
                  <Check size={17} className="shrink-0 text-emerald-600" />
                  <span className="text-sm text-slate-600">
                    {feature}
                  </span>
                </div>
              ))}
            </div>

            <button
              type="button"
              className={`w-full rounded-xl px-4 py-3 text-sm font-semibold transition ${
                plan.popular
                  ? "bg-indigo-600 text-white hover:bg-indigo-700"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              Select plan
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Subscriptions;
