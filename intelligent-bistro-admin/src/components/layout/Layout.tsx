import { useState, useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

const STORAGE_KEY = 'bistro_sidebar_collapsed'

export function Layout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(STORAGE_KEY)
      return stored ? JSON.parse(stored) : false
    }
    return false
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sidebarCollapsed))
  }, [sidebarCollapsed])

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />

      <main
        className="pt-16 min-h-screen transition-all duration-300 bg-[var(--bg-primary)]"
        style={{ paddingLeft: sidebarCollapsed ? '72px' : '240px' }}
      >
        <Topbar sidebarCollapsed={sidebarCollapsed} />
        <div className="p-6 overflow-y-auto">
          <Outlet />
        </div>
      </main>
    </div>
  )
}