
import { useEffect, useState } from "react";
import {
  ShoppingBag,
  PackageCheck,
  ArrowRight,
  XCircle,
  CreditCard,
} from "lucide-react";

import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useBooks } from "../context/BookContext";
import PageHeading from "../components/common/PageHeading";
import {serverURL} from "../utils/serverURL";

const orderAPI_URL = `${serverURL}/api/orders/`;

function Orders() {
  const { user } = useAuth();

  const {
    getOrders,
    cancelOrder,
    books,
    completeOrder,
    downloadInvoice,
  } = useBooks();

  const isAdmin = ["admin", "librarian"].includes(user?.role);

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [cancellingOrder, setCancellingOrder] = useState(null);
  const [payingOrder, setPayingOrder] = useState(null);
  const [completingOrder, setCompletingOrder] = useState(null);
  const [downloadingInvoice, setDownloadingInvoice] = useState(null);

  const fetchOrders = async () => {
    if (!user?.user_id) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    const result = await getOrders(user.user_id, isAdmin);

    if (result.success) {
      setOrders(result.orders);
    } else {
      setError(result.error);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchOrders();
  }, [user?.user_id, isAdmin]);

  const handleCancelOrder = async (orderId) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel Order #${orderId}?`,
    );

    if (!confirmed) return;

    setCancellingOrder(orderId);
    setError("");
    setSuccessMessage("");

    const result = await cancelOrder(orderId);

    await fetchOrders();

    if (result.success) {
      setSuccessMessage(`Order #${orderId} cancelled successfully.`);
    } else if (result.error === "Order is already cancelled.") {
      setSuccessMessage(`Order #${orderId} was already cancelled.`);
    } else {
      setError(result.error);
    }

    setCancellingOrder(null);
  };

  // Start Razorpay payment
  const handlePayment = async (order) => {
    setPayingOrder(order.order_id);
    setError("");
    setSuccessMessage("");

    try {
      const createResponse = await fetch(
        `${orderAPI_URL}${order.order_id}/payment/create`,
        {
          method: "POST",
        },
      );

      const createData = await createResponse.json();

      if (!createResponse.ok) {
        throw new Error(createData.detail || "Unable to initiate payment.");
      }

      if (!window.Razorpay) {
        throw new Error(
          "Razorpay Checkout is not loaded. Please refresh the page.",
        );
      }

      const options = {
        key: createData.key_id,
        amount: createData.amount,
        currency: createData.currency,
        name: "Libri",
        description: `Payment for Order #${order.order_id}`,
        order_id: createData.razorpay_order_id,

        handler: async function (response) {
          try {
            const verifyResponse = await fetch(
              `${orderAPI_URL}${order.order_id}/payment/verify`,
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                }),
              },
            );

            const verifyData = await verifyResponse.json();

            if (!verifyResponse.ok) {
              throw new Error(
                verifyData.detail || "Payment verification failed.",
              );
            }

            setSuccessMessage(
              `Payment successful for Order #${order.order_id}.`,
            );

            await fetchOrders();
          } catch (err) {
            setError(
              err.message ||
                "Payment verification failed. Please contact support.",
            );
          } finally {
            setPayingOrder(null);
          }
        },

        modal: {
          ondismiss: function () {
            setPayingOrder(null);
          },
        },

        theme: {
          color: "#4f46e5",
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", function (response) {
        setError(
          response.error?.description || "Payment failed. Please try again.",
        );

        setPayingOrder(null);
      });

      razorpay.open();
    } catch (err) {
      setError(err.message || "Unable to start payment.");
      setPayingOrder(null);
    }
  };

  // Complete order
  const handleCompleteOrder = async (orderId) => {
    const confirmed = window.confirm(`Mark Order #${orderId} as completed?`);

    if (!confirmed) return;

    setCompletingOrder(orderId);
    setError("");
    setSuccessMessage("");

    const result = await completeOrder(orderId);

    if (result.success) {
      setSuccessMessage(`Order #${orderId} completed successfully.`);
      await fetchOrders();
    } else {
      setError(result.error);
    }

    setCompletingOrder(null);
  };

  // Download invoice
  const handleDownloadInvoice = async (orderId) => {
    setDownloadingInvoice(orderId);
    setError("");

    const result = await downloadInvoice(orderId);

    if (!result.success) {
      setError(result.error);
    }

    setDownloadingInvoice(null);
  };

  const completedOrders = orders.filter(
    (order) => order.status === "completed",
  ).length;

  return (
    <div className="space-y-8">
      <PageHeading
        title={isAdmin ? "All orders" : "My orders"}
        description={
          isAdmin
            ? "View and manage customer orders."
            : "View your book purchases and payment history."
        }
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

      {successMessage && (
        <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {successMessage}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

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
            {isAdmin ? "Customer orders" : "Purchase history"}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {isAdmin
              ? "Review customer purchases and payment status."
              : "Your recent book purchases"}
          </p>
        </div>

        {loading ? (
          <p className="px-6 py-16 text-center text-slate-500">
            Loading your orders...
          </p>
        ) : error && orders.length === 0 ? (
          <p className="px-6 py-16 text-center text-red-600">{error}</p>
        ) : orders.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <ShoppingBag size={34} className="mx-auto mb-5 text-indigo-600" />
            <h3 className="text-lg font-bold text-slate-800">No orders yet</h3>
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
              <div key={order.order_id} className="space-y-4 px-6 py-5">
                {/* Order Information */}
                <div className="flex flex-col justify-between gap-3 sm:flex-row">
                  <div>
                    <h3 className="font-semibold text-slate-800">
                      Order #{order.order_id}
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      {new Date(order.order_date).toLocaleDateString()}
                    </p>

                    {isAdmin && (
                      <p className="mt-1 text-sm text-slate-500">
                        Customer ID: {order.user_id}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <span className="font-semibold text-slate-800">
                      ₹{Number(order.total_amount).toFixed(2)}
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        order.status === "completed"
                          ? "bg-emerald-50 text-emerald-700"
                          : order.status === "cancelled"
                            ? "bg-red-50 text-red-700"
                            : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {order.status}
                    </span>

                    <span className="text-sm text-slate-500">
                      Payment: {order.payment_status}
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
                        (book) => Number(book.id) === Number(item.book_id),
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
                              Unit price: ₹{Number(item.unit_price).toFixed(2)}
                            </p>

                            <p className="font-semibold text-slate-800">
                              Subtotal: ₹{Number(item.subtotal).toFixed(2)}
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

                {/* Customer Payment */}
                {!isAdmin &&
                  order.status === "pending" &&
                  order.payment_status === "pending" && (
                    <div className="flex justify-end">
                      <button
                        onClick={() => handlePayment(order)}
                        disabled={payingOrder !== null}
                        className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <CreditCard size={17} />
                        {payingOrder === order.order_id
                          ? "Opening payment..."
                          : "Pay Now"}
                      </button>
                    </div>
                  )}

                {/* Cancel Order */}
                {order.status === "pending" &&
                  order.payment_status === "pending" && (
                    <div className="flex justify-end">
                      <button
                        onClick={() => handleCancelOrder(order.order_id)}
                        disabled={
                          cancellingOrder === order.order_id ||
                          payingOrder !== null
                        }
                        className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <XCircle size={16} />
                        {cancellingOrder === order.order_id
                          ? "Cancelling..."
                          : "Cancel Order"}
                      </button>
                    </div>
                  )}

                {/* Complete Order - Admin/Librarian Only */}
                {isAdmin &&
                  order.status === "pending" &&
                  order.payment_status === "paid" && (
                    <div className="flex justify-end">
                      <button
                        onClick={() => handleCompleteOrder(order.order_id)}
                        disabled={completingOrder !== null}
                        className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {completingOrder === order.order_id
                          ? "Completing..."
                          : "Mark as Completed"}
                      </button>
                    </div>
                  )}

                {/* Download Invoice - Completed and Paid Orders Only */}
                {order.status === "completed" &&
                  order.payment_status === "paid" && (
                    <div className="flex justify-end">
                      <button
                        onClick={() => handleDownloadInvoice(order.order_id)}
                        disabled={downloadingInvoice !== null}
                        className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {downloadingInvoice === order.order_id
                          ? "Downloading..."
                          : "Download Invoice"}
                      </button>
                    </div>
                  )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Orders;
