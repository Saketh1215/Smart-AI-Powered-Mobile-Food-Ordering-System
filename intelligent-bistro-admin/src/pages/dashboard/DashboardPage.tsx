import { PageHeader } from '@/components/layout/PageHeader'
import { BarChart3 } from 'lucide-react'

export default function DashboardPage() {
  return (
    <div>
      <PageHeader title="Dashboard" description="Welcome back! Here's an overview of your restaurant." icon={BarChart3} />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Orders', value: '1,247', change: '+12%' },
          { label: 'Revenue', value: '₹84,320', change: '+8.3%' },
          { label: 'Users', value: '438', change: '+24' },
          { label: 'Avg Rating', value: '4.6 / 5', change: '+0.2' },
        ].map((stat, i) => (
          <div key={i} className="p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--bg-border)]">
            <p className="text-sm text-[var(--text-muted)] mb-2">{stat.label}</p>
            <p className="text-3xl font-bold text-[var(--text-primary)]">{stat.value}</p>
            <p className="text-sm text-[var(--success)] mt-1">{stat.change}</p>
          </div>
        ))}
      </div>
    </div>
  )
}