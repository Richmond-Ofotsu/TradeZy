import { useState } from "react";
import { ArrowDownLeft, ArrowUpRight, DollarSign } from "lucide-react";
import { useBalance, useTransactions, useDeposit, useWithdraw } from "@/hooks/useApi";
import { usd, fmtDate } from "@/lib/helpers";
import Modal from "@/components/Modal";

const TX: Record<string, { label: string; color: string; bg: string }> = {
  deposit: { label: "Deposit", color: "#16a34a", bg: "rgba(22,163,74,0.06)" },
  withdrawal: { label: "Withdraw", color: "#dc2626", bg: "rgba(220,38,38,0.06)" },
  orderlock: { label: "Locked", color: "#ca8a04", bg: "rgba(202,138,4,0.06)" },
  orderrelease: { label: "Released", color: "#3884ff", bg: "rgba(56,132,255,0.06)" },
  tradedebit: { label: "Debit", color: "#dc2626", bg: "rgba(220,38,38,0.06)" },
  tradecredit: { label: "Credit", color: "#16a34a", bg: "rgba(22,163,74,0.06)" },
};

export default function WalletPage() {
  const { data: bal } = useBalance();
  const { data: txs } = useTransactions();
  const deposit = useDeposit();
  const withdraw = useWithdraw();
  const [modal, setModal] = useState<"deposit" | "withdraw" | null>(null);
  const [amt, setAmt] = useState("");

  const list = Array.isArray(txs) ? txs : [];

  const exec = () => {
    const n = parseFloat(amt);
    if (!n || n <= 0) return;
    (modal === "deposit" ? deposit : withdraw).mutate(n, { onSuccess: () => { setModal(null); setAmt(""); } });
  };

  const card: React.CSSProperties = { background: "#fff", border: "1px solid #ebedf1", borderRadius: 10 };

  return (
    <div style={{ padding: 16, maxWidth: 900, margin: "0 auto" }}>
      <div className="grid grid-cols-1 sm:grid-cols-3" style={{ gap: 10, marginBottom: 16 }}>
        {[
          { label: "Balance", value: bal?.balance ?? 0, c: "#1b1f26" },
          { label: "Available", value: bal?.availableBalance ?? 0, c: "#16a34a" },
          { label: "Locked", value: bal?.lockedBalance ?? 0, c: "#ca8a04" },
        ].map((s) => (
          <div key={s.label} style={{ ...card, padding: 14 }}>
            <div style={{ fontSize: 11, color: "#9ca3af", marginBottom: 6, fontWeight: 500 }}>{s.label}</div>
            <div style={{ fontSize: 20, fontWeight: 700, fontFamily: "'JetBrains Mono',monospace", color: s.c }}>{usd(s.value)}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <button onClick={() => { setModal("deposit"); setAmt(""); }} style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 20px", background: "#3884ff", borderRadius: 7, border: "none", fontSize: 12, fontWeight: 700, color: "#fff", cursor: "pointer" }}>
          <ArrowDownLeft style={{ width: 14, height: 14 }} /> Deposit
        </button>
        <button onClick={() => { setModal("withdraw"); setAmt(""); }} style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 20px", background: "#fff", border: "1px solid #ebedf1", borderRadius: 7, fontSize: 12, fontWeight: 700, color: "#1b1f26", cursor: "pointer" }}>
          <ArrowUpRight style={{ width: 14, height: 14 }} /> Withdraw
        </button>
      </div>

      <div style={{ ...card, padding: 0 }}>
        <div style={{ padding: "0 14px", height: 40, lineHeight: "40px", borderBottom: "1px solid #f0f1f3" }}>
          <span style={{ fontSize: 13, fontWeight: 700 }}>Transactions</span>
        </div>
        {list.length === 0 ? (
          <div style={{ textAlign: "center", padding: "40px 0", color: "#9ca3af", fontSize: 12 }}>No transactions</div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", fontSize: 12, borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ color: "#9ca3af", borderBottom: "1px solid #f0f1f3", fontSize: 11 }}>
                  <th style={{ textAlign: "left", padding: "8px 14px", fontWeight: 500 }}>Type</th>
                  <th style={{ textAlign: "right", padding: "8px 14px", fontWeight: 500 }}>Amount</th>
                  <th className="hidden sm:table-cell" style={{ textAlign: "right", padding: "8px 14px", fontWeight: 500 }}>Balance</th>
                  <th style={{ textAlign: "right", padding: "8px 14px", fontWeight: 500 }}>Date</th>
                </tr>
              </thead>
              <tbody>
                {list.map((tx) => {
                  const s = TX[tx.type.toLowerCase()] ?? { label: tx.type, color: "#6b7280", bg: "rgba(107,114,128,0.06)" };
                  return (
                    <tr key={tx.id} style={{ borderBottom: "1px solid #f8f9fb" }}>
                      <td style={{ padding: "8px 14px" }}>
                        <span style={{ fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 4, color: s.color, background: s.bg }}>{s.label}</span>
                      </td>
                      <td style={{ padding: "8px 14px", textAlign: "right", fontFamily: "'JetBrains Mono',monospace", fontWeight: 600, color: tx.amount >= 0 ? "#16a34a" : "#dc2626" }}>
                        {tx.amount >= 0 ? "+" : ""}{usd(tx.amount)}
                      </td>
                      <td className="hidden sm:table-cell" style={{ padding: "8px 14px", textAlign: "right", fontFamily: "'JetBrains Mono',monospace", color: "#6b7280" }}>{usd(tx.balanceAfter)}</td>
                      <td style={{ padding: "8px 14px", textAlign: "right", color: "#9ca3af", whiteSpace: "nowrap", fontSize: 11 }}>{fmtDate(tx.createdAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={modal !== null} onClose={() => setModal(null)} title={modal === "deposit" ? "Deposit" : "Withdraw"}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ position: "relative" }}>
            <DollarSign style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", width: 14, height: 14, color: "#9ca3af" }} />
            <input type="number" step="any" value={amt} onChange={(e) => setAmt(e.target.value)} placeholder="0.00" autoFocus
              style={{ width: "100%", background: "#f8f9fb", border: "1px solid #ebedf1", borderRadius: 8, padding: "10px 12px 10px 32px", fontSize: 14, fontFamily: "'JetBrains Mono',monospace", color: "#1b1f26", outline: "none" }}
            />
          </div>
          <div style={{ display: "flex", gap: 4 }}>
            {[1000, 5000, 10000, 50000].map((v) => (
              <button key={v} onClick={() => setAmt(String(v))} style={{ flex: 1, padding: "6px 0", fontSize: 10, fontWeight: 600, color: "#6b7280", background: "#f4f5f7", border: "1px solid #ebedf1", borderRadius: 5, cursor: "pointer" }}>
                ${v >= 1000 ? `${v / 1000}k` : v}
              </button>
            ))}
          </div>
          {modal === "withdraw" && bal && <div style={{ fontSize: 11, color: "#9ca3af" }}>Available: {usd(bal.availableBalance)}</div>}
          <button onClick={exec} disabled={deposit.isPending || withdraw.isPending} style={{
            padding: "10px 0", borderRadius: 7, border: "none", fontSize: 13, fontWeight: 700, color: "#fff", cursor: "pointer",
            opacity: (deposit.isPending || withdraw.isPending) ? 0.5 : 1,
            background: modal === "deposit" ? "#3884ff" : "#dc2626",
          }}>
            {(deposit.isPending || withdraw.isPending) ? "Processing…" : modal === "deposit" ? "Deposit" : "Withdraw"}
          </button>
        </div>
      </Modal>
    </div>
  );
}