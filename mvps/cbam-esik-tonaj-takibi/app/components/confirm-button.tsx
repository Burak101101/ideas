"use client";

export function ConfirmButton({ message, className, children, label }: { message: string; className?: string; children: React.ReactNode; label?: string }) {
  return (
    <button
      type="submit"
      aria-label={label}
      className={className}
      onClick={(e) => {
        if (!confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
