
import { useEffect, useState } from "react";
import {
  ShoppingBag,
  PackageCheck,
  CreditCard,
  ArrowRight,
} from "lucide-react";

import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useBooks } from "../context/BookContext";
import PageHeading from "../components/common/PageHeading";

function Orders() {
  const { user } = useAuth();
  const { getOrders, books } = useBooks();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      if (!user?.user_id) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      const result = await getOrders(user.user_id);

      if (result.success) {
        setOrders(result.orders);
      } else {
        setError(result.error);
      }

      setLoading(false);
    };

    fetchOrders();
  }, [user?.user_id]);

  const completedOrders = orders.filter(
    (order) => order.status === "completed",
  ).length;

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
          <p className="text-sm text-slate-500">Total orders</p>
          <h2 className="mt-2 text-3xl font-bold text-slate-900">
            {orders.length}
          </h2>
          <ShoppingBag className="mt-3 text-violet-600" size={24} />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Completed purchases</p>
          <h2 className="mt-2 text-3xl font-bold text-slate-900">
            {completedOrders}
          </h2>
          <PackageCheck className="mt-3 text-emerald-600" size={24} />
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

        {loading ? (
          <p className="px-6 py-16 text-center text-slate-500">
            Loading your orders...
          </p>
        ) : error ? (
          <p className="px-6 py-16 text-center text-red-600">
            {error}
          </p>
        ) : orders.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <ShoppingBag
              size={34}
              className="mx-auto mb-5 text-indigo-600"
            />
            <h3 className="text-lg font-bold text-slate-800">
              No orders yet
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              You haven't purchased any books yet.
            </p>
            <Link
              to="/books"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white"
            >
              Explore books
              <ArrowRight size={17} />
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {orders.map((order) => (
              <div
                key={order.order_id}
                className="space-y-4 px-6 py-5"
              >
                {/* Order Information */}
                <div className="flex flex-col justify-between gap-3 sm:flex-row">
                  <div>
                    <h3 className="font-semibold text-slate-800">
                      Order #{order.order_id}
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      {new Date(order.order_date).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <span className="font-semibold text-slate-800">
                      ₹{Number(order.total_amount).toFixed(2)}
                    </span>

                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      {order.status}
                    </span>

                    <span className="text-sm text-slate-500">
                      {order.payment_status}
                    </span>
                  </div>
                </div>

                {/* Ordered Books */}
                <div className="space-y-3 rounded-xl bg-slate-50 p-4">
                  <h4 className="text-sm font-semibold text-slate-700">
                    Ordered books
                  </h4>

                  {order.items?.length > 0 ? (
                    order.items.map((item) => {
                      const book = books.find(
                        (book) =>
                          Number(book.id) === Number(item.book_id),
                      );

                      return (
                        <div
                          key={item.order_item_id}
                          className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-3 last:border-0 last:pb-0 sm:flex-row"
                        >
                          <div className="flex items-center gap-4">
                            {book?.cover ? (
                              <img
                                src={book.cover}
                                alt={book.title}
                                className="h-20 w-14 rounded-lg object-cover"
                              />
                            ) : (
                              <div className="flex h-20 w-14 items-center justify-center rounded-lg bg-indigo-100 text-xs font-semibold text-indigo-600">
                                Book
                              </div>
                            )}

                            <div>
                              <p className="font-semibold text-slate-800">
                                {book?.title || `Book #${item.book_id}`}
                              </p>

                              <p className="text-sm text-slate-500">
                                {book?.author || "Unknown author"}
                              </p>

                              <p className="text-sm text-slate-500">
                                Quantity: {item.quantity}
                              </p>
                            </div>
                          </div>

                          <div className="text-sm sm:text-right">
                            <p className="text-slate-500">
                              Unit price: ₹
                              {Number(item.unit_price).toFixed(2)}
                            </p>

                            <p className="font-semibold text-slate-800">
                              Subtotal: ₹
                              {Number(item.subtotal).toFixed(2)}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-sm text-slate-500">
                      No book details available for this order.
                    </p>
                  )}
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