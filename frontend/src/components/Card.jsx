export default function Card({ className = "", children, ...props }) {
  return (
    <div
      className={`rounded-2xl border border-slate-200 bg-white p-8 shadow-card ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
