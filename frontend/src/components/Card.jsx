export default function Card({
  children,
  className = '',
  title,
  action,
  icon,
  animate = true,
}) {
  return (
    <section
      data-animate={animate ? 'card' : undefined}
      className={`glass-card p-5 md:p-6 ${className}`}
    >
      {(title || action || icon) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {icon && (
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-500/15 text-orange-300">
                {icon}
              </div>
            )}
            {title ? (
              <h2 className="display text-lg font-bold text-white md:text-xl">{title}</h2>
            ) : null}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
