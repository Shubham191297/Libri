
import { useState } from "react";
import { X, Plus } from "lucide-react";

function AddBookModal({ onClose, onAdd }) {
  const [form, setForm] = useState({
    title: "",
    author: "",
    category: "Fiction",
    stock: 1,
    price: 299
  });

  const update = (key, value) => {
    setForm((old) => ({ ...old, [key]: value }));
  };

  const submit = (e) => {
    e.preventDefault();

    onAdd({
      ...form,
      stock: Number(form.stock),
      total: Number(form.stock),
      price: Number(form.price)
    });
  };

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <div className="modal-head">
          <h2>Add a new book</h2>

          <button className="icon-btn" onClick={onClose}>
            <X size={19} />
          </button>
        </div>

        <form onSubmit={submit}>
          <label>
            Book title
            <input
              required
              value={form.title}
              onChange={(e) => update("title", e.target.value)}
            />
          </label>

          <label>
            Author
            <input
              required
              value={form.author}
              onChange={(e) => update("author", e.target.value)}
            />
          </label>

          <label>
            Category
            <input
              value={form.category}
              onChange={(e) => update("category", e.target.value)}
            />
          </label>

          <label>
            Available copies
            <input
              type="number"
              min="0"
              value={form.stock}
              onChange={(e) => update("stock", e.target.value)}
            />
          </label>

          <label>
            Price
            <input
              type="number"
              min="0"
              value={form.price}
              onChange={(e) => update("price", e.target.value)}
            />
          </label>

          <div className="modal-actions">
            <button type="button" className="secondary-btn" onClick={onClose}>
              Cancel
            </button>

            <button type="submit" className="primary-btn">
              <Plus size={16} /> Add book
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddBookModal;
