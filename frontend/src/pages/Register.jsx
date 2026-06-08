import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register as registerApi } from "../api/auth";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    first_name: "", last_name: "", email: "", password: "", password_confirm: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const set = (f) => (e) => setForm((p) => ({ ...p, [f]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);
    try {
      const { data } = await registerApi(form);
      login(
        { access: data.data.access, refresh: data.data.refresh },
        data.data.user
      );
      navigate("/dashboard");
    } catch (err) {
      const respErrors = err.response?.data?.errors || {};
      const message = err.response?.data?.message || "Registration failed.";
      setErrors({ _global: message, ...respErrors });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.header}>
          <span style={styles.logo}>⬡</span>
          <h1 style={styles.title}>Create account</h1>
          <p style={styles.subtitle}>Join Primetrade today</p>
        </div>

        {errors._global && <div style={styles.errorBox}>{errors._global}</div>}

        <form onSubmit={handleSubmit}>
          <div style={styles.row}>
            <Field label="First name" error={errors.first_name?.[0]}>
              <input style={inp(errors.first_name)} value={form.first_name} onChange={set("first_name")} placeholder="John" required />
            </Field>
            <Field label="Last name" error={errors.last_name?.[0]}>
              <input style={inp(errors.last_name)} value={form.last_name} onChange={set("last_name")} placeholder="Doe" required />
            </Field>
          </div>
          <Field label="Email address" error={errors.email?.[0]}>
            <input style={inp(errors.email)} type="email" value={form.email} onChange={set("email")} placeholder="you@example.com" required />
          </Field>
          <Field label="Password" error={errors.password?.[0]}>
            <input style={inp(errors.password)} type="password" value={form.password} onChange={set("password")} placeholder="Min 8 characters" required />
          </Field>
          <Field label="Confirm password" error={errors.password_confirm?.[0]}>
            <input style={inp(errors.password_confirm)} type="password" value={form.password_confirm} onChange={set("password_confirm")} placeholder="Repeat password" required />
          </Field>
          <button style={styles.btn} type="submit" disabled={loading}>
            {loading ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p style={styles.footer}>
          Already have an account?{" "}
          <Link to="/login" style={styles.link}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}

function Field({ label, error, children }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 5 }}>{label}</label>
      {children}
      {error && <span style={{ color: "#ef4444", fontSize: 12 }}>{error}</span>}
    </div>
  );
}

const inp = (err) => ({
  width: "100%", padding: "10px 14px", borderRadius: 8, fontSize: 14,
  border: `1px solid ${err?.length ? "#ef4444" : "#d1d5db"}`, outline: "none",
});

const styles = {
  page: {
    minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    padding: 20,
  },
  card: {
    background: "#fff", borderRadius: 16, padding: "36px 32px",
    width: "100%", maxWidth: 460,
    boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
  },
  header: { textAlign: "center", marginBottom: 24 },
  logo: { fontSize: 32, display: "block", marginBottom: 6 },
  title: { fontSize: 24, fontWeight: 700, color: "#1e293b", margin: 0 },
  subtitle: { color: "#64748b", fontSize: 14, marginTop: 4 },
  errorBox: {
    background: "#fef2f2", border: "1px solid #fecaca", color: "#dc2626",
    padding: "10px 14px", borderRadius: 8, fontSize: 14, marginBottom: 16,
  },
  row: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 },
  btn: {
    width: "100%", padding: "12px", marginTop: 4, borderRadius: 8,
    background: "#6366f1", color: "#fff", border: "none",
    fontSize: 15, fontWeight: 600, cursor: "pointer",
  },
  footer: { textAlign: "center", marginTop: 20, fontSize: 14, color: "#64748b" },
  link: { color: "#6366f1", fontWeight: 600, textDecoration: "none" },
};
