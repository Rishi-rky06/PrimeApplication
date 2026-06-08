import { useAuth } from "../context/AuthContext";
import { logout as logoutApi } from "../api/auth";

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();

  const handleLogout = async () => {
    try {
      const refresh = localStorage.getItem("refresh_token");
      await logoutApi(refresh);
    } catch { /* token already expired — proceed */ }
    logout();
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.brand}>
        <span style={styles.logo}>⬡</span>
        <span style={styles.brandText}>Primetrade</span>
      </div>
      <div style={styles.right}>
        {user && (
          <>
            <span style={styles.badge(isAdmin)}>{isAdmin ? "Admin" : "User"}</span>
            <span style={styles.name}>{user.full_name || user.email}</span>
            <button style={styles.btn} onClick={handleLogout}>Logout</button>
          </>
        )}
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "0 24px", height: 60,
    background: "#fff", borderBottom: "1px solid #e2e8f0",
    position: "sticky", top: 0, zIndex: 100,
    boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
  },
  brand: { display: "flex", alignItems: "center", gap: 8 },
  logo: { fontSize: 22, color: "#6366f1" },
  brandText: { fontWeight: 700, fontSize: 18, color: "#1e293b" },
  right: { display: "flex", alignItems: "center", gap: 12 },
  badge: (isAdmin) => ({
    padding: "2px 10px", borderRadius: 99, fontSize: 12, fontWeight: 600,
    background: isAdmin ? "#ede9fe" : "#f0fdf4",
    color: isAdmin ? "#7c3aed" : "#16a34a",
  }),
  name: { color: "#64748b", fontSize: 14 },
  btn: {
    padding: "6px 14px", borderRadius: 6, border: "1px solid #e2e8f0",
    background: "#fff", cursor: "pointer", fontSize: 14, color: "#64748b",
    transition: "background 0.15s",
  },
};
