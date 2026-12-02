
import {
  ShoppingBag,
  PackageCheck,
  CreditCard,
  ArrowRight,
} from "lucide-react";

import { Link } from "react-router-dom";
import PageHeading from "../components/common/PageHeading";

function Orders() {
  const orders = [];

  return (
    <div className="space-y-8">
      <PageHeading
        title="My orders"
        description="View your book purchases and payment history."
        action={
          <Link
            to="/books"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Browse books
            <ArrowRight size={17} />
          </Link>
        }
      />

      {/* Order Summary */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total orders</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {orders.length}
              </h2>
            </div>
            <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
              <ShoppingBag size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Completed purchases</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                0
              </h2>
            </div>
            <div className="rounded-xl bg-emerald-100 p-3 text-emerald-600">
              <PackageCheck size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Orders List */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-5">
          <h2 className="text-lg font-bold text-slate-800">
            Purchase history
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Your recent book purchases
          </p>
        </div>

        {orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="mb-5 rounded-2xl bg-indigo-50 p-5 text-indigo-600">
              <ShoppingBag size={34} />
            </div>

            <h3 className="text-lg font-bold text-slate-800">
              No orders yet
            </h3>

            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
              You haven't purchased any books yet. Browse our catalogue
              to discover books you might love.
            </p>

            <Link
              to="/books"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Explore books
              <ArrowRight size={17} />
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {orders.map((order) => (
              <div
                key={order.id}
                className="flex flex-col justify-between gap-4 px-6 py-5 sm:flex-row sm:items-center"
              >
                <div>
                  <h3 className="font-semibold text-slate-800">
                    Order #{order.id}
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {order.date}
                  </p>
                </div>

                <div className="flex items-center gap-5">
                  <span className="font-semibold text-slate-800">
                    ₹{order.amount}
                  </span>

                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    {order.status}
                  </span>

                  <CreditCard size={18} className="text-slate-400" />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Orders;
