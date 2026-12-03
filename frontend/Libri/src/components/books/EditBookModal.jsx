
import { useEffect, useState } from "react";
import { X } from "lucide-react";

function EditBookModal({ book, onClose, onUpdate, loading }) {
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
    price: "",
    stock: "",
  });

  useEffect(() => {
    if (book) {
      setForm({
        title: book.title || "",
        author: book.author || "",
        category: book.category || "Fiction",
        isbn: book.isbn || "",
        description: book.description || "",
        cover_url: book.cover_url || "",
        publisher: book.publisher || "",
        publication_year: book.publication_year ?? "",
        book_language: book.book_language || "",
        edition: book.edition || "",
        total_pages: book.total_pages ?? "",
        price: book.price ?? "",
        stock: book.stock ?? "",
      });
    }
  }, [book]);

  const updateField = (key, value) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    await onUpdate({
      ...form,
      publication_year: form.publication_year === "" ? null : Number(form.publication_year),
      total_pages: form.total_pages === "" ? null : Number(form.total_pages),
      price: Number(form.price),
      stock: Number(form.stock),
    });
  };

  const fields = [
    ["title", "Title"],
    ["author", "Author"],
    ["isbn", "ISBN"],
    ["category", "Category"],
    ["publisher", "Publisher"],
    ["publication_year", "Publication Year"],
    ["book_language", "Language"],
    ["edition", "Edition"],
    ["total_pages", "Total Pages"],
    ["price", "Price (₹)"],
    ["stock", "Available Stock"],
    ["cover_url", "Cover Image URL"],
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
        <div className="sticky top-0 flex items-center justify-between border-b bg-white p-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Edit Book</h2>
            <p className="text-sm text-slate-500">Update book information</p>
          </div>

          <button onClick={onClose} disabled={loading}>
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {fields.map(([key, label]) => (
              <div key={key}>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  {label}
                </label>
                <input
                  type={
                    ["publication_year", "total_pages", "price", "stock"].includes(key)
                      ? "number"
                      : "text"
                  }
                  min={
                    ["price", "stock", "total_pages"].includes(key) ? 0 : undefined
                  }
                  step={key === "price" ? "0.01" : "1"}
                  value={form[key]}
                  onChange={(e) => updateField(key, e.target.value)}
                  required={["title", "author", "isbn", "price", "stock"].includes(key)}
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
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div className="flex justify-end gap-3 border-t pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditBookModal;