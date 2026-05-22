import { PageHeader } from '@/components/layout/PageHeader'
import { UtensilsCrossed } from 'lucide-react'

export default function MenuPage() {
  return (
    <div>
      <PageHeader title="Menu Manager" description="Manage your restaurant menu" icon={UtensilsCrossed} />
      <div className="p-8 rounded-2xl bg-[var(--bg-surface)] border border-[var(--bg-border)] text-center text-[var(--text-muted)]">
        Menu management features coming soon
      </div>
    </div>
  )
}