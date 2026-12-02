
import { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";

import { initialBooks } from "../data/books";
import { useAuth } from "../context/AuthContext";

import PageHeading from "../components/common/PageHeading";
import BookGrid from "../components/books/BookGrid";
import AddBookModal from "../components/books/AddBookModal";

function Books() {
  const { user } = useAuth();

  const [books, setBooks] = useState(initialBooks);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);

  const isLibrarian = user?.role === "librarian";

  const filteredBooks = useMemo(() => {
    return books.filter((book) =>
      `${book.title} ${book.author} ${book.category}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [books, search]);

  const addBook = (book) => {
    setBooks((old) => [
      {
        ...book,
        id: Date.now(),
        color: "blue",
        initials: book.title.slice(0, 2).toUpperCase(),
      },
      ...old,
    ]);

    setShowModal(false);
  };

  const borrowBook = (book) => {
    if (book.stock <= 0) {
      alert("This book is currently unavailable.");
      return;
    }

    setBooks((old) =>
      old.map((item) =>
        item.id === book.id
          ? { ...item, stock: item.stock - 1 }
          : item
      )
    );

    alert(`You borrowed ${book.title}`);
  };

  const buyBook = (book) => {
    alert(`Purchase functionality for ${book.title} is coming next.`);
  };

  return (
    <div className="space-y-8">
      <PageHeading
        title="Book catalogue"
        description="Discover and explore books in your library."
        action={
          isLibrarian && (
            <button
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Plus size={17} />
              Add a book
            </button>
          )
        }
      />

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm sm:max-w-lg">
          <Search size={18} className="text-slate-400" />

          <input
            type="text"
            placeholder="Search books, authors or categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
          />
        </div>

        <span className="text-sm font-medium text-slate-500">
          {filteredBooks.length} books found
        </span>
      </div>

      <BookGrid
        books={filteredBooks}
        onBorrow={borrowBook}
        onBuy={buyBook}
      />

      {showModal && (
        <AddBookModal
          onClose={() => setShowModal(false)}
          onAdd={addBook}
        />
      )}
    </div>
  );
}

export default Books;
