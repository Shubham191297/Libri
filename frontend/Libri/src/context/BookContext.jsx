import { createContext, useContext, useEffect, useState } from "react";
import { serverURL } from "../utils/serverURL";

const BookContext = createContext(null);

const API_URL = `${serverURL}/api/books/`;
const ORDER_API_URL = `${serverURL}/api/orders/`;
const BORROWING_API_URL = `${serverURL}/api/borrowings/`;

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
      const response = await fetch(API_URL, {
        cache: "no-store",
      });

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
      const response = await fetch(BORROWING_API_URL, {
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

  const getBorrowedBooks = async (userId) => {
    try {
      const [borrowingResponse, booksResponse] = await Promise.all([
        fetch(BORROWING_API_URL),
        fetch(API_URL),
      ]);

      if (!borrowingResponse.ok || !booksResponse.ok) {
        throw new Error("Failed to fetch borrowed books.");
      }

      const borrowingData = await borrowingResponse.json();
      const booksData = await booksResponse.json();

      const bookMap = new Map(booksData.map((book) => [book.book_id, book]));

      return borrowingData
        .filter(
          (record) =>
            Number(record.user_id) === Number(userId) &&
            record.status === "borrowed",
        )
        .map((record) => {
          const book = bookMap.get(record.book_id);

          return {
            id: record.borrowing_id,
            bookId: record.book_id,
            title: book?.title || `Book #${record.book_id}`,
            author: book?.author || "Unknown author",
            borrowDate: record.borrow_date,
            dueDate: record.due_date,
            status: record.status,
            fineAmount: record.fine_amount,
          };
        });
    } catch (error) {
      throw error;
    }
  };

  // Create a new order
  const createOrder = async (bookId, userId, quantity = 1) => {
    try {
      const response = await fetch(ORDER_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: userId,
          items: [
            {
              book_id: bookId,
              quantity: quantity,
            },
          ],
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Failed to place order.");
      }

      // Update frontend stock after successful purchase
      setBooks((previousBooks) =>
        previousBooks.map((book) =>
          book.id === bookId ? { ...book, stock: book.stock - quantity } : book,
        ),
      );

      return {
        success: true,
        order: data,
      };
    } catch (err) {
      return {
        success: false,
        error: err.message,
      };
    }
  };

  // Fetch orders belonging to a particular user
  const getOrders = async (userId, isAdmin = false) => {
    try {
      const response = await fetch(`${ORDER_API_URL}`);

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.detail || "Failed to fetch orders",
        };
      }

      const filteredOrders = isAdmin
        ? data
        : data.filter((order) => Number(order.user_id) === Number(userId));

      return {
        success: true,
        orders: filteredOrders,
      };
    } catch (error) {
      return {
        success: false,
        error: "Unable to connect to the server",
      };
    }
  };

  const cancelOrder = async (orderId) => {
    try {
      const response = await fetch(`${ORDER_API_URL}${orderId}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.detail || "Failed to cancel order",
        };
      }

      // Fetch the latest stock from the backend
      await getBooks();

      return {
        success: true,
        message: data.message || "Order cancelled successfully",
      };
    } catch (error) {
      console.error("Cancellation error:", error);

      return {
        success: false,
        error: "Unable to connect to the server",
      };
    }
  };

  // Complete an order
  const completeOrder = async (orderId) => {
    try {
      const response = await fetch(`${ORDER_API_URL}${orderId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: "completed",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.detail || "Failed to complete order",
        };
      }

      return {
        success: true,
        message: data.message || "Order completed successfully",
      };
    } catch (error) {
      return {
        success: false,
        error: "Unable to connect to the server",
      };
    }
  };

  const downloadInvoice = async (orderId) => {
    try {
      const response = await fetch(
        `${ORDER_API_URL}${orderId}/invoice`,
      );

      if (!response.ok) {
        const data = await response.json();
        return {
          success: false,
          error: data.detail || "Unable to download invoice",
        };
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `Libri_Invoice_${orderId}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);

      return { success: true };
    } catch (error) {
      console.error("Invoice download error:", error);

      return {
        success: false,
        error: "Unable to connect to the server",
      };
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
        getBorrowedBooks,
        addBook,
        updateBook,
        deleteBook,
        createOrder,
        getOrders,
        cancelOrder,
        completeOrder,
        downloadInvoice,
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
