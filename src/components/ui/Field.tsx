import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes, ReactNode } from "react";

const controlClass = "mt-1.5 min-h-12 w-full rounded-xl border border-border-control bg-surface px-3.5 py-3 text-[15px] text-text shadow-sm transition placeholder:text-text-muted/70 hover:border-accent/60 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15 disabled:cursor-not-allowed disabled:opacity-60";

type Shared = { label: string; hint?: string; error?: string; id?: string; className?: string };

export function TextInput({ label, hint, error, id, name, className = "", ...props }: Shared & InputHTMLAttributes<HTMLInputElement>) {
  const fieldId = id ?? name;
  const helpId = fieldId ? `${fieldId}-help` : undefined;
  return <div className={className}>
    <label htmlFor={fieldId} className="block text-sm font-semibold text-text">{label}</label>
    <input {...props} id={fieldId} name={name} aria-invalid={Boolean(error)} aria-describedby={error || hint ? helpId : undefined} className={`${controlClass} ${error ? "border-danger focus:border-danger focus:ring-danger/15" : ""} ${props.className ?? ""}`} />
    {(error || hint) && <p id={helpId} className={`mt-1.5 text-xs ${error ? "text-danger" : "text-text-muted"}`}>{error ?? hint}</p>}
  </div>;
}

export function TextArea({ label, hint, error, id, name, className = "", ...props }: Shared & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const fieldId = id ?? name;
  const helpId = fieldId ? `${fieldId}-help` : undefined;
  return <div className={className}>
    <label htmlFor={fieldId} className="block text-sm font-semibold text-text">{label}</label>
    <textarea {...props} id={fieldId} name={name} aria-invalid={Boolean(error)} aria-describedby={error || hint ? helpId : undefined} className={`${controlClass} min-h-32 resize-y leading-relaxed ${error ? "border-danger focus:border-danger focus:ring-danger/15" : ""} ${props.className ?? ""}`} />
    {(error || hint) && <p id={helpId} className={`mt-1.5 text-xs ${error ? "text-danger" : "text-text-muted"}`}>{error ?? hint}</p>}
  </div>;
}

export function SelectField({ label, hint, error, id, name, className = "", children, ...props }: Shared & SelectHTMLAttributes<HTMLSelectElement> & { children: ReactNode }) {
  const fieldId = id ?? name;
  const helpId = fieldId ? `${fieldId}-help` : undefined;
  return <div className={className}>
    <label htmlFor={fieldId} className="block text-sm font-semibold text-text">{label}</label>
    <div className="relative">
      <select {...props} id={fieldId} name={name} aria-invalid={Boolean(error)} aria-describedby={error || hint ? helpId : undefined} className={`${controlClass} appearance-none pr-10 ${error ? "border-danger focus:border-danger focus:ring-danger/15" : ""} ${props.className ?? ""}`}>{children}</select>
      <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"><path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </div>
    {(error || hint) && <p id={helpId} className={`mt-1.5 text-xs ${error ? "text-danger" : "text-text-muted"}`}>{error ?? hint}</p>}
  </div>;
}
