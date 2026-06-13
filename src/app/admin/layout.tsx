// Minimal wrapper — auth protection lives in (dashboard)/layout.tsx
// Login page lives at /admin/login and must NOT inherit auth checks
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
