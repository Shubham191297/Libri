
import { useState } from "react";
import { X, Plus } from "lucide-react";

function AddBookModal({ onClose, onAdd, loading }) {
  const [form, setForm] = useState({
    title: "",
    author: "",
    category: "Fiction",
    isbn: "",
    description: "",
    cover_url: "",
    publisher: "",
    publication_year: "",
    book_language: "",
    edition: "",
    total_pages: "",
    price: "299",
    stock: "1",
  });

  const updateField = (key, value) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    await onAdd({
      ...form,
      publication_year:
        form.publication_year === ""
          ? null
          : Number(form.publication_year),
      total_pages:
        form.total_pages === ""
          ? null
          : Number(form.total_pages),
      price: Number(form.price),
      stock: Number(form.stock),
    });
  };

  const fields = [
    ["title", "Book Title", "text"],
    ["author", "Author", "text"],
    ["isbn", "ISBN", "text"],
    ["category", "Category", "text"],
    ["publisher", "Publisher", "text"],
    ["publication_year", "Publication Year", "number"],
    ["book_language", "Language", "text"],
    ["edition", "Edition", "text"],
    ["total_pages", "Total Pages", "number"],
    ["price", "Price (₹)", "number"],
    ["stock", "Available Copies", "number"],
    ["cover_url", "Cover Image URL", "text"],
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-white p-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Add a New Book
            </h2>
            <p className="text-sm text-slate-500">
              Enter complete book information
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {fields.map(([key, label, type]) => (
              <div key={key}>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  {label}
                </label>

                <input
                  type={type}
                  min={
                    ["price", "stock", "total_pages"].includes(key)
                      ? 0
                      : undefined
                  }
                  step={key === "price" ? "0.01" : "1"}
                  required={["title", "author", "isbn", "price", "stock"].includes(key)}
                  value={form[key]}
                  onChange={(e) => updateField(key, e.target.value)}
                  placeholder={`Enter ${label.toLowerCase()}`}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            ))}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Description
            </label>

            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              placeholder="Enter book description"
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <Plus size={16} />
              {loading ? "Adding..." : "Add Book"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddBookModal;
