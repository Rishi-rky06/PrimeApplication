import { useState, useEffect, useCallback } from "react";
import { getProducts, createProduct, updateProduct, deleteProduct } from "../api/products";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import ProductForm from "../components/ProductForm";
import Toast, { useToast } from "../components/Toast";

export default function Dashboard() {
  const { isAdmin } = useAuth();
  const { toast, show, hide } = useToast();

  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(null); // null | { mode: "create"|"edit", product?: {} }
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, page_size: 8 };
      if (search) params.search = search;
      const { data } = await getProducts(params);
      setProducts(data.data);
      setMeta(data.meta);
    } catch {
      show("Failed to load products.", "error");
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  // Debounce search
  useEffect(() => { setPage(1); }, [search]);

  const handleCreate = async (formData) => {
    setSaving(true);
    try {
      await createProduct(formData);
      show("Product created successfully!", "success");
      setModal(null);
      fetchProducts();
    } catch (err) {
      show(err.response?.data?.message || "Failed to create product.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (formData) => {
    setSaving(true);
    try {
      await updateProduct(modal.product.id, formData);
      show("Product updated successfully!", "success");
      setModal(null);
      fetchProducts();
    } catch (err) {
      show(err.response?.data?.message || "Failed to update product.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteProduct(deleteConfirm.id);
      show("Product deleted.", "success");
      setDeleteConfirm(null);
      fetchProducts();
    } catch {
      show("Failed to delete product.", "error");
    }
  };

  return (
    <div style={styles.root}>
      <Navbar />
      <Toast toast={toast} hide={hide} />

      <main style={styles.main}>
        {/* Header bar */}
        <div style={styles.topBar}>
          <div>
            <h2 style={styles.pageTitle}>Products</h2>
            <p style={styles.pageSubtitle}>
              {meta ? `${meta.total} product${meta.total !== 1 ? "s" : ""} total` : "Loading…"}
            </p>
          </div>
          <div style={styles.topRight}>
            <input
              style={styles.searchInput}
              placeholder="Search products…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {isAdmin && (
              <button style={styles.createBtn} onClick={() => setModal({ mode: "create" })}>
                + New Product
              </button>
            )}
          </div>
        </div>

        {/* Role notice */}
        {!isAdmin && (
          <div style={styles.notice}>
            You have read-only access. Contact an admin to create or modify products.
          </div>
        )}

        {/* Product grid */}
        {loading ? (
          <div style={styles.center}>
            <div style={styles.spinner} />
          </div>
        ) : products.length === 0 ? (
          <div style={styles.empty}>
            <span style={{ fontSize: 40 }}>📦</span>
            <p>No products found.</p>
            {isAdmin && (
              <button style={styles.createBtn} onClick={() => setModal({ mode: "create" })}>
                Create your first product
              </button>
            )}
          </div>
        ) : (
          <div style={styles.grid}>
            {products.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                isAdmin={isAdmin}
                onEdit={() => setModal({ mode: "edit", product: p })}
                onDelete={() => setDeleteConfirm(p)}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {meta && meta.total_pages > 1 && (
          <div style={styles.pagination}>
            <button style={styles.pageBtn} disabled={!meta.previous} onClick={() => setPage((p) => p - 1)}>
              ← Prev
            </button>
            <span style={styles.pageInfo}>Page {meta.page} of {meta.total_pages}</span>
            <button style={styles.pageBtn} disabled={!meta.next} onClick={() => setPage((p) => p + 1)}>
              Next →
            </button>
          </div>
        )}
      </main>

      {/* Create / Edit Modal */}
      {modal && (
        <Modal title={modal.mode === "create" ? "Create Product" : "Edit Product"} onClose={() => setModal(null)}>
          <ProductForm
            initial={modal.product || {}}
            onSubmit={modal.mode === "create" ? handleCreate : handleUpdate}
            onCancel={() => setModal(null)}
            loading={saving}
          />
        </Modal>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirm && (
        <Modal title="Delete Product" onClose={() => setDeleteConfirm(null)}>
          <p style={{ marginBottom: 20, color: "#374151" }}>
            Are you sure you want to delete <strong>{deleteConfirm.name}</strong>?
            This action can be reversed by an administrator.
          </p>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
            <button style={styles.cancelBtn} onClick={() => setDeleteConfirm(null)}>Cancel</button>
            <button style={styles.deleteBtn} onClick={handleDelete}>Delete</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function ProductCard({ product, isAdmin, onEdit, onDelete }) {
  return (
    <div style={styles.card}>
      <div style={styles.cardTop}>
        <span style={styles.cardName}>{product.name}</span>
        <span style={styles.stockBadge(product.stock > 0)}>
          {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
        </span>
      </div>
      {product.description && (
        <p style={styles.cardDesc}>{product.description}</p>
      )}
      <div style={styles.cardFooter}>
        <span style={styles.price}>${Number(product.price).toFixed(2)}</span>
        {isAdmin && (
          <div style={{ display: "flex", gap: 6 }}>
            <button style={styles.editBtn} onClick={onEdit}>Edit</button>
            <button style={styles.delBtn} onClick={onDelete}>Delete</button>
          </div>
        )}
      </div>
      <p style={styles.meta}>Added by {product.created_by_email || "—"}</p>
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div style={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={styles.modal}>
        <div style={styles.modalHeader}>
          <h3 style={styles.modalTitle}>{title}</h3>
          <button style={styles.closeBtn} onClick={onClose}>✕</button>
        </div>
        <div style={styles.modalBody}>{children}</div>
      </div>
    </div>
  );
}

const styles = {
  root: { minHeight: "100vh", background: "#f8fafc" },
  main: { maxWidth: 1100, margin: "0 auto", padding: "28px 20px" },
  topBar: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24, flexWrap: "wrap", gap: 12 },
  pageTitle: { fontSize: 24, fontWeight: 700, color: "#1e293b", margin: 0 },
  pageSubtitle: { color: "#64748b", fontSize: 13, marginTop: 2 },
  topRight: { display: "flex", gap: 10, alignItems: "center" },
  searchInput: {
    padding: "9px 14px", borderRadius: 8, border: "1px solid #d1d5db",
    fontSize: 14, width: 220, outline: "none",
  },
  createBtn: {
    padding: "9px 18px", borderRadius: 8, border: "none",
    background: "#6366f1", color: "#fff", fontWeight: 600, fontSize: 14, cursor: "pointer",
  },
  notice: {
    background: "#fff7ed", border: "1px solid #fed7aa", color: "#c2410c",
    padding: "10px 16px", borderRadius: 8, fontSize: 13, marginBottom: 20,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
    gap: 16,
  },
  card: {
    background: "#fff", borderRadius: 12, padding: "18px 20px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)", border: "1px solid #f1f5f9",
    display: "flex", flexDirection: "column", gap: 8,
  },
  cardTop: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 },
  cardName: { fontWeight: 700, fontSize: 16, color: "#1e293b", flex: 1 },
  stockBadge: (inStock) => ({
    padding: "2px 8px", borderRadius: 99, fontSize: 11, fontWeight: 600, whiteSpace: "nowrap",
    background: inStock ? "#f0fdf4" : "#fef2f2",
    color: inStock ? "#16a34a" : "#dc2626",
  }),
  cardDesc: { color: "#64748b", fontSize: 13, lineHeight: 1.5, margin: 0 },
  cardFooter: { display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4 },
  price: { fontWeight: 700, fontSize: 18, color: "#6366f1" },
  editBtn: {
    padding: "5px 12px", borderRadius: 6, border: "1px solid #6366f1",
    background: "#fff", color: "#6366f1", cursor: "pointer", fontSize: 13, fontWeight: 600,
  },
  delBtn: {
    padding: "5px 12px", borderRadius: 6, border: "1px solid #ef4444",
    background: "#fff", color: "#ef4444", cursor: "pointer", fontSize: 13, fontWeight: 600,
  },
  meta: { color: "#94a3b8", fontSize: 11, margin: 0 },
  center: { display: "flex", justifyContent: "center", padding: "60px 0" },
  spinner: {
    width: 36, height: 36,
    border: "4px solid #e2e8f0", borderTop: "4px solid #6366f1",
    borderRadius: "50%", animation: "spin 0.8s linear infinite",
  },
  empty: {
    display: "flex", flexDirection: "column", alignItems: "center",
    gap: 12, padding: "60px 20px", color: "#64748b",
  },
  pagination: { display: "flex", justifyContent: "center", alignItems: "center", gap: 16, marginTop: 28 },
  pageBtn: {
    padding: "8px 18px", borderRadius: 8, border: "1px solid #d1d5db",
    background: "#fff", cursor: "pointer", fontSize: 14,
  },
  pageInfo: { color: "#64748b", fontSize: 14 },
  overlay: {
    position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)",
    display: "flex", alignItems: "center", justifyContent: "center",
    zIndex: 1000, padding: 20,
  },
  modal: {
    background: "#fff", borderRadius: 14, width: "100%", maxWidth: 500,
    boxShadow: "0 20px 60px rgba(0,0,0,0.2)", overflow: "hidden",
  },
  modalHeader: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "18px 24px", borderBottom: "1px solid #f1f5f9",
  },
  modalTitle: { fontWeight: 700, fontSize: 17, color: "#1e293b", margin: 0 },
  closeBtn: { background: "none", border: "none", fontSize: 18, cursor: "pointer", color: "#94a3b8" },
  modalBody: { padding: "20px 24px" },
  cancelBtn: {
    padding: "8px 20px", borderRadius: 6, border: "1px solid #d1d5db",
    background: "#fff", cursor: "pointer", fontSize: 14,
  },
  deleteBtn: {
    padding: "8px 20px", borderRadius: 6, border: "none",
    background: "#ef4444", color: "#fff", cursor: "pointer", fontSize: 14, fontWeight: 600,
  },
};
