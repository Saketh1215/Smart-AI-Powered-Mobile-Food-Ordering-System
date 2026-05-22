import { PageHeader } from '@/components/layout/PageHeader'
import { User } from 'lucide-react'

export default function ProfilePage() {
  return (
    <div>
      <PageHeader title="Profile" description="Manage your admin profile" icon={User} />
      <div className="p-8 rounded-2xl bg-[var(--bg-surface)] border border-[var(--bg-border)] text-center text-[var(--text-muted)]">
        Profile management features coming soon
      </div>
    </div>
  )
}