"use client";
// components/ui/PrintButton.tsx: a button that opens the browser print dialog (print styles hide the site chrome).
import { Printer } from "lucide-react";

export function PrintButton({ label = "Print" }: { label?: string }) {
  return (
    <button type="button" className="btn btn-secondary no-print" onClick={() => window.print()}>
      <Printer size={18} aria-hidden /> {label}
    </button>
  );
}
