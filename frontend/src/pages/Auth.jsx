import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { useApp } from "../context.jsx";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

export default function Auth() {
  const { saveLogin, toast } = useApp();
  const navigate = useNavigate();
  const [mode, setMode] = useState("login"); // "login" or "register"
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "customer" });
  const [busy, setBusy] = useState(false);
  const gsiBtnRef = useRef(null);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;

    function initGsi() {
      if (!window.google?.accounts?.id || !gsiBtnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (response) => {
          try {
            const data = await api("/auth/google", {
              method: "POST",
              body: { credential: response.credential, role: form.role }
            });
            saveLogin(data);
            toast("Welcome, " + data.user.name + "!");
            navigate("/dashboard");
          } catch (error) {
            toast(error.message);
          }
        }
      });
      gsiBtnRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(gsiBtnRef.current, {
        theme: "outline",
        size: "large",
        width: 370,
        text: "continue_with"
      });
    }

    if (window.google?.accounts?.id) {
      initGsi();
      return;
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = initGsi;
    document.head.appendChild(script);
  }, [form.role]);

  async function submit(e) {
    e.preventDefault();
    if (mode === "login") return signIn(form.email, form.password);
    setBusy(true);
    try {
      const data = await api("/auth/register", { method: "POST", body: form });
      saveLogin(data);
      toast("Welcome, " + data.user.name + "!");
      navigate("/dashboard");
    } catch (error) {
      toast(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function signIn(email, password) {
    setBusy(true);
    try {
      const data = await api("/auth/login", { method: "POST", body: { email, password } });
      saveLogin(data);
      toast("Welcome, " + data.user.name + "!");
      navigate("/dashboard");
    } catch (error) {
      toast(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container my-5" style={{ maxWidth: 440 }}>
      <div className="card-box p-4 shadow-sm">
        <h2 className="mb-1">{mode === "login" ? "Welcome back" : "Create your account"}</h2>
        <p className="text-muted small mb-4">
          {mode === "login"
            ? "Sign in to manage your bookings and service requests."
            : "Join HomeEase to book trusted home professionals in minutes."}
        </p>

        {GOOGLE_CLIENT_ID ? (
          <div ref={gsiBtnRef} className="d-flex justify-content-center mb-3" />
        ) : (
          <div className="alert alert-secondary small mb-3" role="status">
            <strong>Google sign-in is not configured.</strong> Set VITE_GOOGLE_CLIENT_ID and GOOGLE_CLIENT_ID to enable verified Google authorization.
          </div>
        )}

        <div className="auth-divider mb-3">
          <span>or continue with email</span>
        </div>

        <form onSubmit={submit}>
          {mode === "register" && (
            <input
              name="name"
              className="form-control mb-2"
              placeholder="Full name"
              value={form.name}
              onChange={change}
              required
            />
          )}
          <input
            name="email"
            type="email"
            className="form-control mb-2"
            placeholder="Email address"
            value={form.email}
            onChange={change}
            required
          />
          <input
            name="password"
            type="password"
            className="form-control mb-2"
            placeholder="Password (min 6 characters)"
            value={form.password}
            onChange={change}
            required
          />
          {mode === "register" && (
            <select name="role" className="form-select mb-3" value={form.role} onChange={change}>
              <option value="customer">Customer (Book services)</option>
              <option value="provider">Service Provider (Accept jobs)</option>
            </select>
          )}
          <button className="btn btn-orange w-100 fw-semibold" disabled={busy}>
            {busy ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}
          </button>
        </form>

        {mode === "login" && (
          <div className="mt-4">
            <div className="small fw-semibold text-muted mb-2">Demo accounts (local project)</div>
            <div className="d-grid gap-2">
              <button type="button" className="btn btn-outline-secondary btn-sm" disabled={busy}
                onClick={() => signIn("customer@homeease.com", "customer123")}>Sign in as Customer</button>
              <button type="button" className="btn btn-outline-secondary btn-sm" disabled={busy}
                onClick={() => signIn("provider@homeease.com", "provider123")}>Sign in as Provider</button>
              <button type="button" className="btn btn-outline-secondary btn-sm" disabled={busy}
                onClick={() => signIn("admin@homeease.com", "admin123")}>Sign in as Admin</button>
            </div>
            <p className="small text-muted mt-2 mb-0">Run <code>npm run seed</code> in the backend first.</p>
          </div>
        )}

        <p className="mt-3 mb-0 text-center small">
          {mode === "login" ? "New to HomeEase? " : "Already have an account? "}
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              setMode(mode === "login" ? "register" : "login");
            }}
          >
            {mode === "login" ? "Create an account" : "Sign in"}
          </a>
        </p>
      </div>

    </div>
  );
}
