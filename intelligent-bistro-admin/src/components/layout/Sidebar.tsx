import { useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  UtensilsCrossed,
  ShoppingCart,
  MessageSquare,
  Gift,
  User,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import * as Tooltip from '@radix-ui/react-tooltip'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/store/authStore'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { badgeCounts } from '@/data/mockDashboardData'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/menu', icon: UtensilsCrossed, label: 'Menu Manager' },
  { to: '/orders', icon: ShoppingCart, label: 'Orders', badge: badgeCounts.orders },
  { to: '/feedback', icon: MessageSquare, label: 'Feedback', badge: badgeCounts.feedback },
  { to: '/promo', icon: Gift, label: 'Promo Codes' },
]

const bottomItems = [
  { to: '/profile', icon: User, label: 'Profile' },
]

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const logout = useAuthStore((state) => state.logout)
  const [showLogoutDialog, setShowLogoutDialog] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const NavItem = ({ item }: { item: typeof navItems[0] }) => {
    const isActive = location.pathname === item.to
    const content = (
      <NavLink
        to={item.to}
        className={cn(
          'group relative flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200',
          isActive
            ? 'bg-[var(--accent-gold)]/10 text-[var(--accent-gold)]'
            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
        )}
      >
        {isActive && (
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-gradient-to-b from-[var(--accent-gold)] to-[#8B5E1A] rounded-r-full" />
        )}

        <item.icon className={cn('h-5 w-5 flex-shrink-0', isActive && 'text-[var(--accent-gold)]')} />

        {!collapsed && (
          <span className={cn('font-medium text-sm flex-1', isActive && 'text-[var(--accent-gold)] font-semibold')}>
            {item.label}
          </span>
        )}

        {item.badge && (
          <span
            className={cn(
              'flex items-center justify-center min-w-5 h-5 rounded-full text-xs font-bold',
              collapsed
                ? 'absolute -top-1 -right-1 w-5 h-5 bg-[var(--error)] text-white'
                : 'px-2 bg-[var(--error)] text-white'
            )}
          >
            {collapsed ? '' : item.badge}
          </span>
        )}
      </NavLink>
    )

    if (collapsed) {
      return (
        <Tooltip.Provider delayDuration={0}>
          <Tooltip.Root>
            <Tooltip.Trigger asChild>{content}</Tooltip.Trigger>
            <Tooltip.Portal>
              <Tooltip.Content
                side="right"
                sideOffset={8}
                className="z-50 px-3 py-2 text-sm bg-[var(--bg-elevated)] text-[var(--text-primary)] rounded-lg shadow-xl border border-[var(--bg-border)]"
              >
                {item.label}
                <Tooltip.Arrow className="fill-[var(--bg-elevated)]" />
              </Tooltip.Content>
            </Tooltip.Portal>
          </Tooltip.Root>
        </Tooltip.Provider>
      )
    }

    return content
  }

  return (
    <>
      <aside
        className={cn(
          'fixed left-0 top-0 h-full bg-[var(--bg-surface)] border-r border-[var(--bg-border)] flex flex-col transition-all duration-300 z-50',
          collapsed ? 'w-[72px]' : 'w-[240px]'
        )}
      >
        {/* Logo */}
        <div className="h-16 flex items-center px-4 border-b border-[var(--bg-border)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--accent-gold)] to-[#8B5E1A] flex items-center justify-center flex-shrink-0">
              <span className="text-white font-bold text-lg">🍽️</span>
            </div>
            {!collapsed && (
              <span className="text-[var(--accent-gold)] font-bold text-lg whitespace-nowrap">
                Bistro Admin
              </span>
            )}
          </div>
        </div>

        <div className="h-[2px] bg-gradient-to-r from-[var(--accent-gold)] via-[#D4AF37] to-transparent" />

        {/* Navigation */}
        <nav className="flex-1 py-4 overflow-y-auto">
          <ul className="space-y-1 px-3">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavItem item={item} />
              </li>
            ))}
          </ul>

          <div className="my-4 mx-3 h-px bg-[var(--bg-border)]" />

          <ul className="space-y-1 px-3">
            {bottomItems.map((item) => (
              <li key={item.to}>
                <NavItem item={item} />
              </li>
            ))}
          </ul>
        </nav>

        {/* Bottom Actions */}
        <div className="p-3 border-t border-[var(--bg-border)]">
          <button
            onClick={() => setShowLogoutDialog(true)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[var(--text-secondary)] hover:bg-[var(--error)]/10 hover:text-[var(--error)] transition-all duration-200"
          >
            <LogOut className="h-5 w-5 flex-shrink-0" />
            {!collapsed && <span className="font-medium text-sm">Logout</span>}
          </button>

          <button
            onClick={onToggle}
            className="w-full mt-2 flex items-center justify-center p-2 rounded-xl bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-border)] transition-colors"
          >
            {collapsed ? (
              <ChevronRight className="h-5 w-5" />
            ) : (
              <div className="flex items-center gap-2">
                <ChevronLeft className="h-5 w-5" />
                {!collapsed && <span className="text-xs">Collapse</span>}
              </div>
            )}
          </button>
        </div>
      </aside>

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