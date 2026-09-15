import AdminAuthGuard from '@/components/admin/AdminAuthGuard'
import AdminSidebar   from '@/components/admin/AdminSidebar'
import { Toaster }    from 'react-hot-toast'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminAuthGuard>
      {/* Required for toast() messages to appear on admin pages */}
      <Toaster
        position="top-right"
        toastOptions={{ style: { background: '#1C1C1C', color: '#FAF8F4', border: '1px solid rgba(255,255,255,0.1)', fontSize: 13 } }}
      />
      <div
        className="admin-page"
        style={{
          minHeight: '100vh',
          background: '#0D0D0D',
          color: '#E8E8E8',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          cursor: 'default',
        }}
      >
        <AdminSidebar />
        {/* Below 1024px the sidebar is a drawer, so the content takes the full
            width and clears the fixed 56px top bar instead of the 256px rail. */}
        <main className="admin-main">
          {children}
        </main>
      </div>
    </AdminAuthGuard>
  )
}
