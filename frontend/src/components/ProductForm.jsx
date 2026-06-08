import { useState } from "react";

export default function ProductForm({ initial = {}, onSubmit, onCancel, loading }) {
  const [form, setForm] = useState({
    name: initial.name ?? "",
    description: initial.description ?? "",
    price: initial.price ?? "",
    stock: initial.stock ?? 0,
  });
  const [errors, setErrors] = useState({});

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required.";
    if (!form.price || Number(form.price) <= 0) e.price = "Price must be greater than 0.";
    if (Number(form.stock) < 0) e.stock = "Stock cannot be negative.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    onSubmit({ ...form, price: Number(form.price), stock: Number(form.stock) });
  };

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <Field label="Product Name *" error={errors.name}>
        <input style={inp(errors.name)} value={form.name} onChange={set("name")} placeholder="e.g. Premium Widget" />
      </Field>
      <Field label="Description">
        <textarea style={{ ...inp(), height: 80, resize: "vertical" }} value={form.description} onChange={set("description")} placeholder="Optional description..." />
      </Field>
      <div style={styles.row}>
        <Field label="Price (USD) *" error={errors.price}>
          <input style={inp(errors.price)} type="number" step="0.01" min="0.01" value={form.price} onChange={set("price")} placeholder="0.00" />
        </Field>
        <Field label="Stock" error={errors.stock}>
          <input style={inp(errors.stock)} type="number" min="0" value={form.stock} onChange={set("stock")} />
        </Field>
      </div>
      <div style={styles.actions}>
        <button type="button" style={styles.cancelBtn} onClick={onCancel} disabled={loading}>Cancel</button>
        <button type="submit" style={styles.submitBtn} disabled={loading}>
          {loading ? "Saving…" : (initial.id ? "Update Product" : "Create Product")}
        </button>
      </div>
    </form>
  );
}

function Field({ label, error, children }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 4 }}>{label}</label>
      {children}
      {error && <span style={{ color: "#ef4444", fontSize: 12 }}>{error}</span>}
    </div>
  );
}

const inp = (err) => ({
  width: "100%", padding: "8px 12px", borderRadius: 6, fontSize: 14,
  border: `1px solid ${err ? "#ef4444" : "#d1d5db"}`,
  outline: "none", background: "#fff",
});

const styles = {
  form: { padding: "4px 0" },
  row: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 },
  actions: { display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 8 },
  cancelBtn: {
    padding: "8px 20px", borderRadius: 6, border: "1px solid #d1d5db",
    background: "#fff", cursor: "pointer", fontSize: 14, color: "#374151",
  },
  submitBtn: {
    padding: "8px 20px", borderRadius: 6, border: "none",
    background: "#6366f1", color: "#fff", cursor: "pointer", fontSize: 14, fontWeight: 600,
  },
};
