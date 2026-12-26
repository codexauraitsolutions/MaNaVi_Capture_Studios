import './admin.css'
import AdminAuthGuard from '@/components/admin/AdminAuthGuard'
import AdminDock      from '@/components/admin/AdminDock'
import { Toaster }    from 'react-hot-toast'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminAuthGuard>
      {/* Required for toast() messages to appear on admin pages */}
      <Toaster
        position="top-right"
        toastOptions={{ style: { background: 'var(--a-surface)', color: 'var(--a-text)', border: '1px solid var(--a-border)', fontSize: 15 } }}
      />
      <div
        className="admin-page"
        style={{
          minHeight: '100vh',

          color: 'var(--a-text)',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          cursor: 'default',
        }}
      >
        <AdminDock />
        <main className="admin-main">
          {children}
        </main>
      </div>
    </AdminAuthGuard>
  )
}
