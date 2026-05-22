import { useState } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/button'
import { usePromoStore, PromoCode } from '@/store/promoStore'
import {
  Plus,
  Edit2,
  Trash2,
  ToggleLeft,
  ToggleRight,
  Gift,
  Percent,
  IndianRupee,
  Copy,
  Check,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'

export default function PromoCodePage() {
  const { promoCodes, addPromoCode, updatePromoCode, deletePromoCode, togglePromoCode } = usePromoStore()

  const [showForm, setShowForm] = useState(false)
  const [editingPromo, setEditingPromo] = useState<PromoCode | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  // Form state
  const [code, setCode] = useState('')
  const [description, setDescription] = useState('')
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage')
  const [discountValue, setDiscountValue] = useState('')
  const [minOrderValue, setMinOrderValue] = useState('')
  const [maxDiscount, setMaxDiscount] = useState('')
  const [usageLimit, setUsageLimit] = useState('')
  const [validDays, setValidDays] = useState('365')

  const resetForm = () => {
    setCode('')
    setDescription('')
    setDiscountType('percentage')
    setDiscountValue('')
    setMinOrderValue('')
    setMaxDiscount('')
    setUsageLimit('')
    setValidDays('365')
    setEditingPromo(null)
  }

  const handleOpenForm = (promo?: PromoCode) => {
    if (promo) {
      setEditingPromo(promo)
      setCode(promo.code)
      setDescription(promo.description)
      setDiscountType(promo.discountType)
      setDiscountValue(promo.discountValue.toString())
      setMinOrderValue(promo.minOrderValue.toString())
      setMaxDiscount(promo.maxDiscount?.toString() || '')
      setUsageLimit(promo.usageLimit?.toString() || '')
      setValidDays(Math.floor((new Date(promo.validUntil).getTime() - Date.now()) / (24 * 60 * 60 * 1000)).toString())
    } else {
      resetForm()
    }
    setShowForm(true)
  }

  const handleSubmit = () => {
    if (!code.trim()) {
      toast.error('Please enter a promo code')
      return
    }
    if (!discountValue || parseFloat(discountValue) <= 0) {
      toast.error('Please enter a valid discount value')
      return
    }

    const promoData = {
      code: code.toUpperCase().trim(),
      description: description || `${discountValue}% off`,
      discountType,
      discountValue: parseFloat(discountValue),
      minOrderValue: parseFloat(minOrderValue) || 0,
      maxDiscount: maxDiscount ? parseFloat(maxDiscount) : null,
      usageLimit: usageLimit ? parseInt(usageLimit) : null,
      isActive: true,
      validFrom: new Date().toISOString(),
      validUntil: new Date(Date.now() + parseInt(validDays || '365') * 24 * 60 * 60 * 1000).toISOString(),
    }

    if (editingPromo) {
      updatePromoCode(editingPromo.id, promoData)
      toast.success('Promo code updated!')
    } else {
      addPromoCode(promoData)
      toast.success('Promo code created!')
    }

    setShowForm(false)
    resetForm()
  }

  const handleDelete = () => {
    if (deleteId) {
      deletePromoCode(deleteId)
      toast.success('Promo code deleted!')
      setDeleteId(null)
    }
  }

  const copyCode = (promo: PromoCode) => {
    navigator.clipboard.writeText(promo.code)
    setCopiedId(promo.id)
    setTimeout(() => setCopiedId(null), 2000)
    toast.success('Code copied!')
  }

  const activePromos = promoCodes.filter(p => p.isActive)
  const inactivePromos = promoCodes.filter(p => !p.isActive)

  return (
    <div>
      <PageHeader
        title="Promo Codes"
        description="Manage discount codes for your customers"
        icon={Gift}
        actions={
          <Button onClick={() => handleOpenForm()} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Promo Code
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--bg-border)]">
          <p className="text-sm text-[var(--text-muted)] mb-1">Active Codes</p>
          <p className="text-3xl font-bold text-[var(--accent-gold)]">{activePromos.length}</p>
        </div>
        <div className="p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--bg-border)]">
          <p className="text-sm text-[var(--text-muted)] mb-1">Total Uses</p>
          <p className="text-3xl font-bold text-[var(--text-primary)]">
            {promoCodes.reduce((sum, p) => sum + p.usedCount, 0)}
          </p>
        </div>
        <div className="p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--bg-border)]">
          <p className="text-sm text-[var(--text-muted)] mb-1">Inactive Codes</p>
          <p className="text-3xl font-bold text-[var(--text-muted)]">{inactivePromos.length}</p>
        </div>
      </div>

      {/* Promo Codes List */}
      <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--bg-border)] overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[var(--bg-border)]">
              <th className="p-4 text-left text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">Code</th>
              <th className="p-4 text-left text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">Discount</th>
              <th className="p-4 text-left text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">Min Order</th>
              <th className="p-4 text-left text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">Uses</th>
              <th className="p-4 text-left text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">Status</th>
              <th className="p-4 text-left text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody>
            {promoCodes.map((promo) => (
              <tr
                key={promo.id}
                className="border-b border-[var(--bg-border)] last:border-0 hover:bg-[var(--bg-elevated)]/50 transition-colors"
              >
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <code className="px-3 py-1.5 rounded-lg bg-[var(--accent-gold)]/10 text-[var(--accent-gold)] font-mono font-semibold">
                      {promo.code}
                    </code>
                    <button
                      onClick={() => copyCode(promo)}
                      className="p-1.5 rounded-lg hover:bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--accent-gold)] transition-colors"
                    >
                      {copiedId === promo.id ? (
                        <Check className="h-4 w-4 text-[var(--success)]" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] mt-1">{promo.description}</p>
                </td>
                <td className="p-4">
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--text-primary)]">
                    {promo.discountType === 'percentage' ? (
                      <Percent className="h-4 w-4 text-[var(--accent-gold)]" />
                    ) : (
                      <IndianRupee className="h-4 w-4 text-[var(--accent-gold)]" />
                    )}
                    {promo.discountType === 'percentage' ? `${promo.discountValue}%` : `₹${promo.discountValue}`}
                    {promo.maxDiscount && <span className="text-xs text-[var(--text-muted)]"> (max ₹{promo.maxDiscount})</span>}
                  </span>
                </td>
                <td className="p-4 text-sm text-[var(--text-secondary)]">
                  {promo.minOrderValue > 0 ? `₹${promo.minOrderValue}` : 'No minimum'}
                </td>
                <td className="p-4 text-sm text-[var(--text-secondary)]">
                  {promo.usageLimit ? `${promo.usedCount}/${promo.usageLimit}` : promo.usedCount}
                </td>
                <td className="p-4">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                    promo.isActive ? 'bg-[var(--success)]/10 text-[var(--success)]' : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
                  }`}>
                    {promo.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => togglePromoCode(promo.id)}
                      className="p-2 rounded-lg hover:bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--accent-gold)] transition-colors"
                      title={promo.isActive ? 'Deactivate' : 'Activate'}
                    >
                      {promo.isActive ? (
                        <ToggleRight className="h-5 w-5 text-[var(--success)]" />
                      ) : (
                        <ToggleLeft className="h-5 w-5" />
                      )}
                    </button>
                    <button
                      onClick={() => handleOpenForm(promo)}
                      className="p-2 rounded-lg hover:bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--accent-gold)] transition-colors"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setDeleteId(promo.id)}
                      className="p-2 rounded-lg hover:bg-[var(--error)]/10 text-[var(--text-muted)] hover:text-[var(--error)] transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowForm(false)} />
          <div className="relative z-10 w-full max-w-lg mx-4 bg-[var(--bg-surface)] rounded-2xl border border-[var(--bg-border)] shadow-xl">
            <div className="p-6 border-b border-[var(--bg-border)]">
              <h2 className="text-xl font-bold text-[var(--text-primary)]">
                {editingPromo ? 'Edit Promo Code' : 'Create New Promo Code'}
              </h2>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">Promo Code *</label>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="e.g., BISTRO50"
                  className="w-full h-12 px-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--bg-border)] text-lg font-mono font-bold text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-gold)] focus:outline-none uppercase"
                  autoCapitalize="characters"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">Description</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g., 50% off on all orders"
                  className="w-full h-11 px-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--bg-border)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-gold)] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">Discount Type</label>
                  <select
                    value={discountType}
                    onChange={(e) => setDiscountType(e.target.value as 'percentage' | 'fixed')}
                    className="w-full h-11 px-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--bg-border)] text-sm text-[var(--text-primary)] focus:border-[var(--accent-gold)] focus:outline-none"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (₹)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                    Discount Value ({discountType === 'percentage' ? '%' : '₹'})
                  </label>
                  <input
                    type="number"
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    placeholder={discountType === 'percentage' ? '10' : '50'}
                    className="w-full h-11 px-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--bg-border)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-gold)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">Min Order (₹)</label>
                  <input
                    type="number"
                    value={minOrderValue}
                    onChange={(e) => setMinOrderValue(e.target.value)}
                    placeholder="0"
                    className="w-full h-11 px-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--bg-border)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-gold)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">Max Discount (₹)</label>
                  <input
                    type="number"
                    value={maxDiscount}
                    onChange={(e) => setMaxDiscount(e.target.value)}
                    placeholder="No limit"
                    className="w-full h-11 px-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--bg-border)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-gold)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">Usage Limit</label>
                  <input
                    type="number"
                    value={usageLimit}
                    onChange={(e) => setUsageLimit(e.target.value)}
                    placeholder="Unlimited"
                    className="w-full h-11 px-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--bg-border)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-gold)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">Valid For (days)</label>
                  <input
                    type="number"
                    value={validDays}
                    onChange={(e) => setValidDays(e.target.value)}
                    placeholder="365"
                    className="w-full h-11 px-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--bg-border)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-gold)] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-[var(--bg-border)] flex items-center justify-end gap-3">
              <Button variant="outline" onClick={() => { setShowForm(false); resetForm() }}>
                Cancel
              </Button>
              <Button onClick={handleSubmit}>
                {editingPromo ? 'Update' : 'Create'} Promo Code
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={() => setDeleteId(null)}
        title="Delete Promo Code"
        description="Are you sure you want to delete this promo code? This action cannot be undone."
        confirmText="Delete"
        variant="destructive"
        onConfirm={handleDelete}
      />
    </div>
  )
}