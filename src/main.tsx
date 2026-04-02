import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import App from "./App";
import "./index.css";

const qc = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 8000, refetchOnWindowFocus: false } },
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={qc}>
      <BrowserRouter>
        <App />
        <Toaster position="bottom-right" toastOptions={{
          duration: 3000,
          style: { background: "#fff", color: "#1b1f26", border: "1px solid #ebedf1", borderRadius: "8px", fontSize: "12px", padding: "8px 12px", boxShadow: "0 4px 12px rgba(0,0,0,0.06)" },
          success: { iconTheme: { primary: "#16a34a", secondary: "#fff" } },
          error: { iconTheme: { primary: "#dc2626", secondary: "#fff" } },
        }} />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>
);