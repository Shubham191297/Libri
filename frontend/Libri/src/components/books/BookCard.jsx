import { useAuth } from "../../context/AuthContext";
import BookCover from "../common/BookCover";

function BookCard({ book, onBorrow, onBuy, onManage, onDelete }) {
  const { user } = useAuth();

  const isMember = user?.role === "member";
  const isLibrarian = user?.role === "admin";

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex justify-center bg-slate-50 p-6">
        <BookCover book={book} large />
      </div>

      <div className="space-y-4 p-5">
        <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
          {book.category}
        </span>

        <div>
          <h3 className="line-clamp-1 text-lg font-bold text-slate-900">
            {book.title}
          </h3>
          <p className="mt-1 text-sm text-slate-500">{book.author}</p>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              book.stock > 0
                ? "bg-emerald-50 text-emerald-700"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            {book.stock > 0 ? `${book.stock} available` : "Out of stock"}
          </span>

          <span className="text-base font-bold text-slate-900">
            ₹{book.price}
          </span>
        </div>

        {isMember && (
          <div className="space-y-2 border-t border-slate-100 pt-4">
            <button
              disabled={book.stock < 1}
              onClick={() => onBorrow(book)}
              className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              Borrow book
            </button>

            <button
              onClick={() => onBuy(book)}
              className="w-full rounded-xl border border-indigo-200 px-4 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50"
            >
              Buy book · ₹{book.price}
            </button>
          </div>
        )}

        {isLibrarian && (
          <div className="space-y-2 border-t border-slate-100 pt-4">
            <button
              onClick={() => onManage(book)}
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Manage book
            </button>

            <button
              onClick={() => onDelete(book)}
              className="w-full rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
            >
              Delete book
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

export default BookCard;
