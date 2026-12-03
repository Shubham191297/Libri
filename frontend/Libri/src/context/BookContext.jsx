import { createContext, useContext, useEffect, useState } from "react";

const BookContext = createContext(null);

const API_URL = "http://127.0.0.1:8000/api/books/";

function formatBook(book) {
  return {
    ...book,
    id: book.book_id,
    cover: book.cover_url,
    color: "blue",
    initials: book.title.slice(0, 2).toUpperCase(),
  };
}

export function BookProvider({ children }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch all books from the backend
  const getBooks = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(API_URL);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Failed to fetch books.");
      }

      setBooks(data.map(formatBook));

      return { success: true };
    } catch (err) {
      setError(err.message);
      return { success: false, message: err.message };
    } finally {
      setLoading(false);
    }
  };

  // Add a new book to the backend
  const addBook = async (bookData) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(bookData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Failed to add book.");
      }

      const newBook = formatBook(data);

      setBooks((previousBooks) => [newBook, ...previousBooks]);

      return { success: true, book: newBook };
    } catch (err) {
      setError(err.message);
      return { success: false, message: err.message };
    } finally {
      setLoading(false);
    }
  };

  const borrowBook = async (bookId, userId) => {
    try {
      console.log(bookId, userId);
      const response = await fetch("http://127.0.0.1:8000/api/borrowings/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: userId,
          book_id: bookId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Failed to borrow book.");
      }

      // Update available stock in frontend
      setBooks((oldBooks) =>
        oldBooks.map((book) =>
          book.id === bookId ? { ...book, stock: book.stock - 1 } : book,
        ),
      );

      return {
        success: true,
        borrowing: data,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  };

  // Update an existing book
  const updateBook = async (bookId, bookData) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_URL}${bookId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(bookData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Failed to update book.");
      }

      const updatedBook = formatBook(data);

      setBooks((previousBooks) =>
        previousBooks.map((book) => (book.id === bookId ? updatedBook : book)),
      );

      return { success: true, book: updatedBook };
    } catch (err) {
      setError(err.message);
      return { success: false, message: err.message };
    } finally {
      setLoading(false);
    }
  };

  // Delete a book
  const deleteBook = async (bookId) => {
    setLoading(true);
    setError(null);

    try {
      console.log("Deleting book with ID:", bookId);
      const response = await fetch(`${API_URL}${bookId}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Failed to delete book.");
      }

      setBooks((previousBooks) =>
        previousBooks.filter((book) => book.id !== bookId),
      );

      return { success: true, message: data.message };
    } catch (err) {
      setError(err.message);
      return { success: false, message: err.message };
    } finally {
      setLoading(false);
    }
  };

  // Fetch books when the provider loads
  useEffect(() => {
    getBooks();
  }, []);

  return (
    <BookContext.Provider
      value={{
        books,
        setBooks,
        loading,
        error,
        getBooks,
        borrowBook,
        addBook,
        updateBook,
        deleteBook,
      }}
    >
      {children}
    </BookContext.Provider>
  );
}

export function useBooks() {
  const context = useContext(BookContext);

  if (!context) {
    throw new Error("useBooks must be used inside BookProvider");
  }

  return context;
}
