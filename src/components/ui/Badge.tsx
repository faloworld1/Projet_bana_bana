export function Badge({ label, className = '' }: { label: string; className?: string }) {
  return (
    <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${className}`}>
      {label}
    </span>
  );
}
