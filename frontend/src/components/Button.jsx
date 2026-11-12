const variants = {
  primary:
    'bg-[linear-gradient(135deg,#ff6a1a,#ff9a4d)] text-black shadow-[0_12px_30px_rgba(255,106,26,0.35)] hover:brightness-110',
  secondary:
    'bg-[linear-gradient(135deg,#b8f34d,#7be0ff)] text-black shadow-[0_12px_30px_rgba(184,243,77,0.25)] hover:brightness-110',
  ghost:
    'bg-white/5 text-white border border-white/10 hover:bg-white/10 hover:border-white/20',
  danger:
    'bg-orange-500/10 text-orange-300 border border-orange-400/30 hover:bg-orange-500/20',
};

export default function Button({
  children,
  className = '',
  variant = 'primary',
  type = 'button',
  disabled = false,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#07080c] disabled:cursor-not-allowed disabled:opacity-50 active:scale-[0.98] ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
