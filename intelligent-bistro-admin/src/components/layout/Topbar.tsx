import { useState, useRef, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Bell, Sun, Moon, ChevronDown, User, Settings, LogOut } from 'lucide-react'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/store/authStore'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'

const breadcrumbMap: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/menu': 'Menu Manager',
  '/orders': 'Orders',
  '/feedback': 'Feedback',
  '/promo': 'Promo Codes',
  '/profile': 'Profile',
}

interface TopbarProps {
  sidebarCollapsed: boolean
}

const mockNotifications = [
  { id: '1', message: 'New order #ORD1247 placed', time: '2 min ago', unread: true },
  { id: '2', message: 'Low stock: Spicy Burger', time: '15 min ago', unread: true },
  { id: '3', message: 'New feedback received', time: '1 hour ago', unread: true },
]

export function Topbar({ sidebarCollapsed }: TopbarProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const { theme, setTheme } = useTheme()
  const admin = useAuthStore((state) => state.admin)
  const logout = useAuthStore((state) => state.logout)

  const [showNotifications, setShowNotifications] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const [showLogoutDialog, setShowLogoutDialog] = useState(false)

  const notifRef = useRef<HTMLDivElement>(null)
  const profileRef = useRef<HTMLDivElement>(null)

  const pageTitle = breadcrumbMap[location.pathname] || 'Dashboard'
  const unreadCount = mockNotifications.filter(n => n.unread).length

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false)
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setShowProfile(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <>
      <header
        className="fixed top-0 right-0 h-16 bg-[var(--bg-surface)] border-b border-[var(--bg-border)] flex items-center justify-between px-6 z-40 transition-all duration-300"
        style={{ left: sidebarCollapsed ? '72px' : '240px' }}
      >
        <div>
          <h1 className="text-lg font-semibold text-[var(--text-primary)]">{pageTitle}</h1>
          <p className="text-xs text-[var(--text-muted)]">Admin &gt; {pageTitle}</p>
        </div>

        <div className="flex items-center gap-3">
          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative"
            >
              <Bell className="h-5 w-5 text-[var(--text-secondary)]" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[var(--error)] text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </Button>

            {showNotifications && (
              <div className="absolute right-0 top-12 w-80 bg-[var(--bg-surface)] rounded-xl border border-[var(--bg-border)] shadow-xl animate-fade-in overflow-hidden">
                <div className="p-4 border-b border-[var(--bg-border)]">
                  <h3 className="font-semibold text-[var(--text-primary)]">Notifications</h3>
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {mockNotifications.map((notif) => (
                    <div
                      key={notif.id}
                      className="p-4 border-b border-[var(--bg-border)] last:border-0 hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
                    >
                      <p className="text-sm text-[var(--text-primary)] mb-1">{notif.message}</p>
                      <p className="text-xs text-[var(--text-muted)]">{notif.time}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            {theme === 'dark' ? (
              <Sun className="h-5 w-5 text-[var(--text-secondary)]" />
            ) : (
              <Moon className="h-5 w-5 text-[var(--text-secondary)]" />
            )}
          </Button>

          {/* Admin Profile */}
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => setShowProfile(!showProfile)}
              className="flex items-center gap-3 pl-3 border-l border-[var(--bg-border)] hover:bg-[var(--bg-elevated)] rounded-lg py-1 pr-2 transition-colors"
            >
              <div className="hidden sm:block text-right">
                <p className="text-sm font-medium text-[var(--text-primary)]">{admin?.name || 'Admin'}</p>
                <p className="text-xs text-[var(--text-muted)] capitalize">{admin?.role || 'Manager'}</p>
              </div>
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[var(--accent-gold)] to-[#8B5E1A] flex items-center justify-center">
                <span className="text-white font-semibold text-sm">
                  {admin?.name?.charAt(0) || 'A'}
                </span>
              </div>
              <ChevronDown className="h-4 w-4 text-[var(--text-muted)]" />
            </button>

            {showProfile && (
              <div className="absolute right-0 top-14 w-56 bg-[var(--bg-surface)] rounded-xl border border-[var(--bg-border)] shadow-xl animate-fade-in overflow-hidden">
                <div className="p-4 border-b border-[var(--bg-border)]">
                  <p className="font-medium text-[var(--text-primary)]">{admin?.name || 'Admin'}</p>
                  <p className="text-sm text-[var(--text-muted)]">{admin?.email || 'admin@bistro.com'}</p>
                </div>
                <div className="py-2">
                  <button
                    onClick={() => { setShowProfile(false); navigate('/profile'); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    <User className="h-4 w-4" />
                    <span className="text-sm">View Profile</span>
                  </button>
                  <button
                    onClick={() => { setShowProfile(false); navigate('/profile'); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    <Settings className="h-4 w-4" />
                    <span className="text-sm">Settings</span>
                  </button>
                </div>
                <div className="p-2 border-t border-[var(--bg-border)]">
                  <button
                    onClick={() => { setShowProfile(false); setShowLogoutDialog(true); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-[var(--error)] hover:bg-[var(--error)]/10 transition-colors rounded-lg"
                  >
                    <LogOut className="h-4 w-4" />
                    <span className="text-sm font-medium">Logout</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <ConfirmDialog
        open={showLogoutDialog}
        onOpenChange={setShowLogoutDialog}
        title="Logout"
        description="Are you sure you want to logout from the admin portal?"
        confirmText="Logout"
        variant="destructive"
        onConfirm={handleLogout}
      />
    </>
  )
}