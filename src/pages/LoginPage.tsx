import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "@/stores/authStore";
import { getErrorMessage } from "@/lib/helpers";
import { Zap, Mail, Lock, AlertCircle, Loader2 } from "lucide-react";
import FormField from "@/components/FormField";
import toast from "react-hot-toast";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login, isLoading } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password.trim()) { setError("Fill in all fields"); return; }
    try {
      await login(email.trim(), password);
      toast.success("Welcome back!");
      navigate("/dashboard", { replace: true });
    } catch (err: unknown) {
      const msg = getErrorMessage(err);
      setError(msg);
      toast.error(msg);
    }
  };

  return (
    <div className="flex items-center justify-center px-4" style={{ minHeight: "100vh", background: "#f8f9fb" }}>
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute rounded-full" style={{ top: "15%", left: "25%", width: 400, height: 400, background: "rgba(56,132,255,0.04)", filter: "blur(120px)" }} />
        <div className="absolute rounded-full" style={{ bottom: "20%", right: "20%", width: 300, height: 300, background: "rgba(99,102,241,0.03)", filter: "blur(100px)" }} />
      </div>

      <div className="w-full relative" style={{ maxWidth: 380 }}>
        <div className="text-center" style={{ marginBottom: 32 }}>
          <div
            className="inline-flex items-center justify-center"
            style={{ width: 56, height: 56, borderRadius: 16, background: "linear-gradient(135deg, #3884ff, #2563eb)", marginBottom: 16, boxShadow: "0 8px 24px rgba(56,132,255,0.2)" }}
          >
            <Zap className="text-white" style={{ width: 28, height: 28 }} />
          </div>
          <h1 className="font-bold" style={{ fontSize: 24, color: "#1a1d26" }}>Welcome back</h1>
          <p style={{ fontSize: 14, color: "#98a2b3", marginTop: 6 }}>Sign in to your NexTrade account</p>
        </div>

        <div style={{ background: "#ffffff", border: "1px solid #e5e7eb", borderRadius: 16, padding: 32, boxShadow: "0 4px 24px rgba(0,0,0,0.04)" }}>
          {error && (
            <div className="flex items-start gap-2.5" style={{ padding: 14, marginBottom: 20, background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10 }}>
              <AlertCircle style={{ width: 16, height: 16, color: "#dc2626", flexShrink: 0, marginTop: 1 }} />
              <p style={{ fontSize: 12, color: "#dc2626", lineHeight: 1.5 }}>{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <FormField fieldId="login-email" label="Email" icon={Mail} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            <FormField fieldId="login-password" label="Password" icon={Lock} type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />

            <button
              type="submit"
              disabled={isLoading}
              className="flex items-center justify-center gap-2 font-bold text-white transition-all"
              style={{
                padding: "12px 0",
                background: "linear-gradient(135deg, #3884ff, #2563eb)",
                borderRadius: 10,
                border: "none",
                fontSize: 14,
                cursor: isLoading ? "not-allowed" : "pointer",
                opacity: isLoading ? 0.6 : 1,
                boxShadow: "0 4px 16px rgba(56,132,255,0.2)",
              }}
            >
              {isLoading ? <><Loader2 className="animate-spin" style={{ width: 16, height: 16 }} /> Signing in…</> : "Sign In"}
            </button>
          </form>

          <div className="text-center" style={{ marginTop: 28, paddingTop: 22, borderTop: "1px solid #f0f1f3" }}>
            <p style={{ fontSize: 13, color: "#98a2b3" }}>
              Don't have an account?{" "}
              <Link to="/register" style={{ color: "#3884ff", fontWeight: 600, textDecoration: "none" }}>Create one</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}