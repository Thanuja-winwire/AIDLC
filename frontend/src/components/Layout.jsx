export default function Layout({ children }) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center gap-2 px-6 py-4">
          <span aria-hidden="true" className="text-xl">🧺</span>
          <span className="text-lg font-semibold tracking-tight text-slate-900">
            Laundry Service
          </span>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-6 py-8">{children}</main>
    </div>
  )
}
