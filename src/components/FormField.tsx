import type { LucideIcon } from "lucide-react";

interface FormFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  fieldId: string;
  label: string;
  icon: LucideIcon;
}

export default function FormField({ fieldId, label, icon: Icon, ...inputProps }: FormFieldProps) {
  return (
    <div>
      <label
        htmlFor={fieldId}
        className="block font-semibold uppercase tracking-wider"
        style={{ fontSize: 10, color: "#667085", marginBottom: 6 }}
      >
        {label}
      </label>
      <div className="relative">
        <Icon
          className="absolute top-1/2 -translate-y-1/2"
          style={{ left: 12, width: 16, height: 16, color: "#98a2b3" }}
        />
        <input
          id={fieldId}
          name={fieldId}
          {...inputProps}
          className="w-full transition-colors outline-none"
          style={{
            background: "#f8f9fb",
            border: "1px solid #e5e7eb",
            borderRadius: 8,
            padding: "10px 14px 10px 38px",
            fontSize: 13,
            color: "#1a1d26",
          }}
          onFocus={(e) => { e.target.style.borderColor = "#3884ff"; e.target.style.boxShadow = "0 0 0 3px rgba(56,132,255,0.1)"; }}
          onBlur={(e) => { e.target.style.borderColor = "#e5e7eb"; e.target.style.boxShadow = "none"; }}
        />
      </div>
    </div>
  );
}