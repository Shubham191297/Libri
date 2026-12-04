import { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useBooks } from "../context/BookContext";
import PageHeading from "../components/common/PageHeading";
import BookGrid from "../components/books/BookGrid";
import AddBookModal from "../components/books/AddBookModal";
import EditBookModal from "../components/books/EditBookModal";

function Books() {
  const { user } = useAuth();

  const {
    books,
    addBook,
    borrowBook: borrowBookFromContext,
    createOrder,
    updateBook,
    deleteBook,
    loading,
    error,
  } = useBooks();

  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingBook, setEditingBook] = useState(null);

  const isLibrarian = user?.role === "admin";

  const filteredBooks = useMemo(() => {
    return books.filter((book) =>
      `${book.title} ${book.author} ${book.category || ""}`
        .toLowerCase()
        .includes(search.toLowerCase()),
    );
  }, [books, search]);

  const handleAddBook = async (bookData) => {
    const result = await addBook(bookData);

    if (!result.success) {
      alert(result.message);
      return;
    }

    setShowModal(false);
    alert("Book added successfully!");
  };

  const handleUpdateBook = async (bookData) => {
    const result = await updateBook(editingBook.id, bookData);

    if (!result.success) {
      alert(result.message);
      return;
    }

    setEditingBook(null);
    alert("Book updated successfully!");
  };

  const borrowBook = async (book) => {
    if (!user?.user_id) {
      alert("Please log in to borrow a book.");
      return;
    }

    if (book.stock <= 0) {
      alert("This book is currently unavailable.");
      return;
    }

    const result = await borrowBookFromContext(book.id, user.user_id);

    if (!result.success) {
      alert(result.error);
      return;
    }

    alert(
      `You successfully borrowed "${book.title}". Return it by ${result.borrowing.due_date}.`,
    );
  };

  const handleDeleteBook = async (book) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${book.title}"?`,
    );

    if (!confirmed) return;

    const result = await deleteBook(book.id);

    if (!result.success) {
      alert(result.message);
      return;
    }

    alert("Book deleted successfully!");
  };

  const buyBook = async (book) => {
    if (!user?.user_id) {
      alert("Please log in to purchase a book.");
      return;
    }

    if (book.stock <= 0) {
      alert("This book is currently unavailable.");
      return;
    }

    const confirmed = window.confirm(
      `Do you want to purchase "${book.title}" for ₹${book.price}?`,
    );

    if (!confirmed) return;

    const result = await createOrder(book.id, user.user_id);

    if (!result.success) {
      alert(result.error);
      return;
    }

    alert(
      `Your order has been placed successfully!\nOrder ID: ${result.order.order_id}\nAmount: ₹${result.order.total_amount}`,
    );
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

      {loading && books.length === 0 && (
        <p className="text-sm text-slate-500">Loading books...</p>
      )}

      {error && books.length === 0 && (
        <p className="text-sm text-red-600">{error}</p>
      )}

      {!loading && !error && books.length === 0 && (
        <p className="text-sm text-slate-500">
          No books available in the catalogue.
        </p>
      )}

      <BookGrid
        books={filteredBooks}
        onBorrow={borrowBook}
        onBuy={buyBook}
        onManage={setEditingBook}
        onDelete={handleDeleteBook}
      />

      {showModal && (
        <AddBookModal
          onClose={() => setShowModal(false)}
          onAdd={handleAddBook}
          loading={loading}
        />
      )}

      {editingBook && (
        <EditBookModal
          book={editingBook}
          onClose={() => setEditingBook(null)}
          onUpdate={handleUpdateBook}
          loading={loading}
        />
      )}
    </div>
  );
}

export default Books;
