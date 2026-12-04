
import { useEffect, useState } from "react";
import {
  BookMarked,
  Clock3,
  BookOpen,
  ArrowRight,
} from "lucide-react";

import { Link } from "react-router-dom";
import PageHeading from "../components/common/PageHeading";
import { useAuth } from "../context/AuthContext";
import { useBooks } from "../context/BookContext";

function BorrowedBooks() {
  const { user } = useAuth();
  const { getBorrowedBooks } = useBooks();

  const [borrowed, setBorrowed] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadBorrowedBooks = async () => {
      try {
        setLoading(true);
        const data = await getBorrowedBooks(user.user_id);
        setBorrowed(data);
      } catch (err) {
        setError(err.message || "Unable to load borrowed books.");
      } finally {
        setLoading(false);
      }
    };

    if (user?.user_id) {
      loadBorrowedBooks();
    } else {
      setLoading(false);
    }
  }, [user, getBorrowedBooks]);

  const upcomingDeadlines = borrowed.filter((book) => {
    const dueDate = new Date(book.dueDate);
    const now = new Date();
    const nextWeek = new Date();

    nextWeek.setDate(now.getDate() + 7);

    return dueDate >= now && dueDate <= nextWeek;
  }).length;

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return (
    <div className="space-y-8">
      <PageHeading
        title="My borrowed books"
        description="Track your active borrowings and return deadlines."
        action={
          <Link
            to="/books"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            <BookOpen size={17} />
            Browse books
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Active borrowings</p>
          <h2 className="mt-2 text-3xl font-bold text-slate-900">
            {borrowed.length}
          </h2>
          <BookMarked className="mt-3 text-violet-600" size={24} />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Upcoming deadlines</p>
          <h2 className="mt-2 text-3xl font-bold text-slate-900">
            {upcomingDeadlines}
          </h2>
          <Clock3 className="mt-3 text-orange-600" size={24} />
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-5">
          <h2 className="text-lg font-bold text-slate-800">
            Current borrowings
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {borrowed.length} active loans
          </p>
        </div>

        {loading ? (
          <p className="px-6 py-16 text-center text-slate-500">
            Loading borrowed books...
          </p>
        ) : error ? (
          <p className="px-6 py-16 text-center text-red-600">
            {error}
          </p>
        ) : borrowed.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="mb-5 rounded-2xl bg-indigo-50 p-5 text-indigo-600">
              <BookMarked size={34} />
            </div>

            <h3 className="text-lg font-bold text-slate-800">
              No borrowed books yet
            </h3>

            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
              You haven't borrowed any books yet. Explore our catalogue
              and find something interesting to read.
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
            {borrowed.map((book) => (
              <div
                key={book.id}
                className="flex flex-col justify-between gap-4 px-6 py-5 sm:flex-row sm:items-center"
              >
                <div>
                  <h3 className="font-semibold text-slate-800">
                    {book.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {book.author}
                  </p>
                </div>

                <span className="inline-flex items-center gap-2 text-sm font-medium text-orange-600">
                  <Clock3 size={16} />
                  Due: {formatDate(book.dueDate)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default BorrowedBooks;
