import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "@/stores/authStore";
import { getErrorMessage } from "@/lib/helpers";
import { Zap, User, Mail, Lock, AlertCircle, Loader2 } from "lucide-react";
import FormField from "@/components/FormField";
import toast from "react-hot-toast";

export default function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { register, isLoading } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!fullName.trim() || !email.trim() || !password.trim()) { setError("Fill in all fields"); return; }
    if (password.length < 8) { setError("Password must be at least 8 characters"); return; }
    try {
      await register(email.trim(), password, fullName.trim());
      toast.success("Account created! Sign in now.");
      navigate("/login", { replace: true });
    } catch (err: unknown) {
      const msg = getErrorMessage(err);
      setError(msg);
      toast.error(msg);
    }
  };

  return (
    <div className="flex items-center justify-center px-4" style={{ minHeight: "100vh", background: "#f8f9fb" }}>
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute rounded-full" style={{ bottom: "15%", right: "25%", width: 400, height: 400, background: "rgba(22,163,74,0.03)", filter: "blur(120px)" }} />
      </div>

      <div className="w-full relative" style={{ maxWidth: 380 }}>
        <div className="text-center" style={{ marginBottom: 32 }}>
          <div
            className="inline-flex items-center justify-center"
            style={{ width: 56, height: 56, borderRadius: 16, background: "linear-gradient(135deg, #16a34a, #3884ff)", marginBottom: 16, boxShadow: "0 8px 24px rgba(22,163,74,0.15)" }}
          >
            <Zap className="text-white" style={{ width: 28, height: 28 }} />
          </div>
          <h1 className="font-bold" style={{ fontSize: 24, color: "#1a1d26" }}>Create account</h1>
          <p style={{ fontSize: 14, color: "#98a2b3", marginTop: 6 }}>Start trading in minutes</p>
        </div>

        <div style={{ background: "#ffffff", border: "1px solid #e5e7eb", borderRadius: 16, padding: 32, boxShadow: "0 4px 24px rgba(0,0,0,0.04)" }}>
          {error && (
            <div className="flex items-start gap-2.5" style={{ padding: 14, marginBottom: 20, background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10 }}>
              <AlertCircle style={{ width: 16, height: 16, color: "#dc2626", flexShrink: 0, marginTop: 1 }} />
              <p style={{ fontSize: 12, color: "#dc2626", lineHeight: 1.5 }}>{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <FormField fieldId="reg-name" label="Full Name" icon={User} type="text" autoComplete="name" required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="John Doe" />
            <FormField fieldId="reg-email" label="Email" icon={Mail} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            <FormField fieldId="reg-pass" label="Password" icon={Lock} type="password" autoComplete="new-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min 8 characters" />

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
              {isLoading ? <><Loader2 className="animate-spin" style={{ width: 16, height: 16 }} /> Creating…</> : "Create Account"}
            </button>
          </form>

          <div className="text-center" style={{ marginTop: 28, paddingTop: 22, borderTop: "1px solid #f0f1f3" }}>
            <p style={{ fontSize: 13, color: "#98a2b3" }}>
              Already have an account?{" "}
              <Link to="/login" style={{ color: "#3884ff", fontWeight: 600, textDecoration: "none" }}>Sign In</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}