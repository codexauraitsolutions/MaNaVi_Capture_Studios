import AdminAuthGuard from '@/components/admin/AdminAuthGuard'
import AdminSidebar   from '@/components/admin/AdminSidebar'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminAuthGuard>
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        background: '#0D0D0D',
        color: '#E8E8E8',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        cursor: 'default',
      }}>
        <AdminSidebar />
        <main style={{ flex: 1, marginLeft: 256, overflowY: 'auto', minHeight: '100vh' }}>
          {children}
        </main>
      </div>
    </AdminAuthGuard>
  )
}
