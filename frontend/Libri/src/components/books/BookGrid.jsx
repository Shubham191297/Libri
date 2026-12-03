
import { BookOpen } from "lucide-react";
import BookCard from "./BookCard";

function BookGrid({ books, onBorrow, onBuy, onManage, onDelete }) {
  if (!books.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
        <div className="mb-4 rounded-2xl bg-indigo-50 p-5 text-indigo-600">
          <BookOpen size={34} />
        </div>

        <h3 className="text-lg font-bold text-slate-800">
          No books found
        </h3>

        <p className="mt-2 text-sm text-slate-500">
          Try another search term or category.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {books.map((book) => (
        <BookCard
          key={book.id}
          book={book}
          onBorrow={onBorrow}
          onBuy={onBuy}
          onManage={onManage}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

export default BookGrid;
