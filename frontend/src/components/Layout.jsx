export default function Layout({ title, children }) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center px-6 py-4">
          <span className="text-lg font-semibold text-brand-600">Order Management</span>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-6 py-10">
        {title && <h1 className="mb-6 text-2xl font-semibold tracking-tight">{title}</h1>}
        {children}
      </main>
    </div>
  )
}
