export default function Field({ label, id, error, children, className = '' }) {
  return (
    <label className={`flex flex-col gap-1.5 text-sm ${className}`} htmlFor={id}>
      {label && <span className="font-medium text-zinc-300">{label}</span>}
      {children}
      {error && <span className="text-xs text-orange-300">{error}</span>}
    </label>
  );
}

export const inputClassName = 'input-field';
