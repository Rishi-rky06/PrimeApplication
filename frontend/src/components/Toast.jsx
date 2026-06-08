import { useEffect, useState } from "react";

export function useToast() {
  const [toast, setToast] = useState(null);

  const show = (message, type = "success") => {
    setToast({ message, type });
  };

  const hide = () => setToast(null);

  return { toast, show, hide };
}

export default function Toast({ toast, hide }) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(hide, 3500);
    return () => clearTimeout(t);
  }, [toast, hide]);

  if (!toast) return null;

  const bg = toast.type === "success" ? "#22c55e" : "#ef4444";

  return (
    <div style={{ ...styles.toast, background: bg }}>
      <span>{toast.message}</span>
      <button style={styles.close} onClick={hide}>✕</button>
    </div>
  );
}

const styles = {
  toast: {
    position: "fixed", bottom: 24, right: 24,
    color: "#fff", padding: "12px 20px", borderRadius: 8,
    display: "flex", alignItems: "center", gap: 12,
    boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
    zIndex: 9999, minWidth: 220, maxWidth: 400,
    fontSize: 14, fontWeight: 500,
    animation: "slideIn 0.25s ease",
  },
  close: {
    background: "transparent", border: "none", color: "#fff",
    cursor: "pointer", fontSize: 16, marginLeft: "auto", lineHeight: 1,
  },
};
