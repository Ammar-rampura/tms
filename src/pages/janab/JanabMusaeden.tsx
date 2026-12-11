import { useEffect, useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Headphones,
  Search,
  Plus,
  Trash2,
  Edit2,
  ShieldCheck,
  ShieldAlert,
  User,
  Phone,
  Mail,
  MapPin,
  Hash,
  ArrowRight,
  Sparkles,
  CreditCard,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { db } from '@/lib/db'
import type { Musaeden } from '@/types'
import { Button } from '@/components/ui/button'
import { Input, Label } from '@/components/ui/input'
import { Skeleton } from '@/components/Skeleton'
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { MusaedenIdCard } from '@/components/MusaedenIdCard'
import { toast } from 'sonner'

export function JanabMusaeden() {
  const [list, setList] = useState<Musaeden[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [genderFilter, setGenderFilter] = useState<'All' | 'Male' | 'Female'>('All')

  // Edit State
  const [editing, setEditing] = useState<Musaeden | null>(null)
  const [editForm, setEditForm] = useState({
    name: '',
    its: '',
    gender: 'Male' as 'Male' | 'Female',
    mobile: '',
    email: '',
    address: '',
    status: 'active' as 'active' | 'inactive',
  })
  const [saving, setSaving] = useState(false)

  // Delete State
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [deletingName, setDeletingName] = useState<string>('')

  // View ID Card Modal State
  const [viewingIdCard, setViewingIdCard] = useState<Musaeden | null>(null)

  useEffect(() => {
    loadMusaedeen()
  }, [])

  async function loadMusaedeen() {
    setLoading(true)
    try {
      const data = await db.getAllMusaedeen()
      setList(data)
    } catch (err) {
      console.error(err)
      toast.error('Failed to load Musaedeen list')
    } finally {
      setLoading(false)
    }
  }

  const filtered = useMemo(() => {
    return list.filter((m) => {
      const matchesGender = genderFilter === 'All' || m.gender === genderFilter
      const q = query.trim().toLowerCase()
      if (!q) return matchesGender

      const matchesText =
        m.name.toLowerCase().includes(q) ||
        m.its.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q) ||
        m.mobile.includes(q)

      return matchesGender && matchesText
    })
  }, [list, query, genderFilter])

  const counts = useMemo(() => {
    const male = list.filter((m) => m.gender === 'Male').length
    const female = list.filter((m) => m.gender === 'Female').length
    const active = list.filter((m) => m.status === 'active').length
    return { total: list.length, male, female, active }
  }, [list])

  function openEdit(m: Musaeden) {
    setEditing(m)
    setEditForm({
      name: m.name,
      its: m.its,
      gender: m.gender,
      mobile: m.mobile,
      email: m.email || '',
      address: m.address || '',
      status: m.status,
    })
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault()
    if (!editing) return
    setSaving(true)
    try {
      await db.updateMusaeden(editing.id, editForm)
      toast.success('Musaed details updated successfully')
      setEditing(null)
      loadMusaedeen()
    } catch (err) {
      console.error(err)
      toast.error('Failed to update Musaed details')
    } finally {
      setSaving(false)
    }
  }

  async function confirmDelete() {
    if (!deletingId) return
    try {
      await db.deleteMusaeden(deletingId)
      toast.success(`Removed ${deletingName}`)
      setDeletingId(null)
      loadMusaedeen()
    } catch (err) {
      console.error(err)
      toast.error('Failed to remove Musaed')
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl font-bold tracking-tight text-ink dark:text-primary-50">
              Musaedeen Management
            </h1>
            <span className="rounded-full bg-brass-500/15 px-2.5 py-0.5 text-xs font-semibold text-brass-700 dark:text-brass-300 border border-brass-400/20">
              {counts.total} Enrolled
            </span>
          </div>
          <p className="text-xs text-ink/60 dark:text-primary-100/60 mt-1">
            Oversee, inspect, edit, print ID badges, and manage Quran listeners & assistants
          </p>
        </div>

        <Link to="/musaeden/register">
          <Button variant="brass" size="sm" className="gap-2 shadow-glow">
            <Plus className="h-4 w-4" /> Add New Musaed
          </Button>
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="card-surface relative overflow-hidden p-4">
          <div className="absolute inset-x-0 top-0 h-1 bg-primary-600" />
          <p className="text-[10px] font-bold uppercase tracking-wider text-ink/45 dark:text-primary-100/45">
            Total Musaedeen
          </p>
          <p className="font-display text-2xl font-bold text-ink dark:text-primary-50 mt-1.5">
            {counts.total}
          </p>
        </div>

        <div className="card-surface relative overflow-hidden p-4">
          <div className="absolute inset-x-0 top-0 h-1 bg-emerald-500" />
          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            Active Status
          </p>
          <p className="font-display text-2xl font-bold text-emerald-700 dark:text-emerald-300 mt-1.5">
            {counts.active}
          </p>
        </div>

        <div className="card-surface relative overflow-hidden p-4">
          <div className="absolute inset-x-0 top-0 h-1 bg-brass-500" />
          <p className="text-[10px] font-bold uppercase tracking-wider text-primary-700 dark:text-brass-300">
            Male
          </p>
          <p className="font-display text-2xl font-bold text-primary-800 dark:text-primary-100 mt-1.5">
            {counts.male}
          </p>
        </div>

        <div className="card-surface relative overflow-hidden p-4">
          <div className="absolute inset-x-0 top-0 h-1 bg-brass-400" />
          <p className="text-[10px] font-bold uppercase tracking-wider text-primary-700 dark:text-brass-300">
            Female
          </p>
          <p className="font-display text-2xl font-bold text-primary-800 dark:text-primary-100 mt-1.5">
            {counts.female}
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="card-surface p-3.5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {(['All', 'Male', 'Female'] as const).map((gender) => (
            <button
              key={gender}
              onClick={() => setGenderFilter(gender)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
                genderFilter === gender
                  ? 'bg-brass-500 text-[#0C1A17] font-bold shadow-sm'
                  : 'text-ink/60 hover:text-ink hover:bg-primary-900/5 dark:text-primary-100/60 dark:hover:bg-primary-100/5'
              }`}
            >
              {gender}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink/40 dark:text-primary-100/40" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, ITS, phone..."
            className="pl-9 h-9 text-xs"
          />
        </div>
      </div>

      {/* Main List */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-44 w-full rounded-2xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card-surface flex flex-col items-center justify-center p-12 text-center text-ink/50 dark:text-primary-100/50">
          <Headphones className="h-10 w-10 mb-2 opacity-30 text-primary-600" />
          <p className="font-semibold text-base">No Musaedeen Found</p>
          <p className="text-xs max-w-sm mt-1">
            {query.trim()
              ? 'No records match your search criteria. Try a different search term.'
              : 'No Musaedeen have been registered yet. Click "Add New Musaed" to enroll the first assistant.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((m) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="card-surface relative overflow-hidden p-5 flex flex-col justify-between hover:shadow-glow transition-all"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-brass-500 to-primary-700 font-display font-bold text-white text-base shadow-soft">
                      {m.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-display font-bold text-ink dark:text-primary-50 line-clamp-1">
                        {m.name}
                      </h4>
                      <p className="font-mono text-xs text-primary-700 dark:text-brass-300 font-semibold">
                        {m.id}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      m.status === 'active'
                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                        : 'bg-red-500/10 text-red-600 dark:text-red-300'
                    }`}
                  >
                    {m.status === 'active' ? (
                      <>
                        <ShieldCheck className="h-3 w-3" /> Active
                      </>
                    ) : (
                      <>
                        <ShieldAlert className="h-3 w-3" /> Inactive
                      </>
                    )}
                  </span>
                </div>

                <div className="mt-4 space-y-1.5 text-xs">
                  <div className="flex items-center gap-2 text-ink/70 dark:text-primary-100/70">
                    <Hash className="h-3.5 w-3.5 text-ink/40 dark:text-primary-100/40" />
                    <span>ITS: <strong className="font-mono text-ink dark:text-primary-50">{m.its}</strong></span>
                    <span className="ml-auto rounded bg-primary-900/[0.04] px-1.5 py-0.5 text-[10px] font-medium text-ink/60 dark:bg-primary-100/[0.06] dark:text-primary-100/60">
                      {m.gender}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-ink/70 dark:text-primary-100/70">
                    <Phone className="h-3.5 w-3.5 text-ink/40 dark:text-primary-100/40" />
                    <span>{m.mobile}</span>
                  </div>

                  {m.email && (
                    <div className="flex items-center gap-2 text-ink/70 dark:text-primary-100/70 truncate">
                      <Mail className="h-3.5 w-3.5 text-ink/40 dark:text-primary-100/40 shrink-0" />
                      <span className="truncate">{m.email}</span>
                    </div>
                  )}

                  {m.address && (
                    <div className="flex items-center gap-2 text-ink/70 dark:text-primary-100/70 truncate">
                      <MapPin className="h-3.5 w-3.5 text-ink/40 dark:text-primary-100/40 shrink-0" />
                      <span className="truncate">{m.address}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action buttons */}
              <div className="mt-5 pt-3 border-t border-primary-900/[0.06] dark:border-primary-100/[0.08] flex items-center justify-between gap-1">
                <div className="flex items-center gap-1.5">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setViewingIdCard(m)}
                    className="h-8 gap-1.5 text-xs border-brass-400/40 text-brass-700 dark:text-brass-300 hover:bg-brass-500/10"
                    title="View & Print ID Card"
                  >
                    <CreditCard className="h-3.5 w-3.5" /> ID Card
                  </Button>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openEdit(m)}
                    className="h-8 gap-1.5 text-xs"
                  >
                    <Edit2 className="h-3.5 w-3.5" /> Edit
                  </Button>
                </div>

                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setDeletingId(m.id)
                    setDeletingName(m.name)
                  }}
                  className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20"
                  title="Remove Musaed"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* ID Card Viewer Modal */}
      <Dialog open={viewingIdCard !== null} onOpenChange={(open) => !open && setViewingIdCard(null)}>
        <DialogContent className="max-w-md p-6 flex flex-col items-center justify-center">
          <DialogTitle className="sr-only">Musaed ID Card</DialogTitle>
          <DialogDescription className="sr-only">
            Digital ID badge with attendance QR code for Musaed
          </DialogDescription>
          {viewingIdCard && (
            <div className="flex flex-col items-center">
              <MusaedenIdCard musaed={viewingIdCard} />
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Musaed Modal */}
      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-w-md">
          <DialogTitle>Edit Musaed Details</DialogTitle>
          <DialogDescription>
            {editing?.name} • ID: {editing?.id}
          </DialogDescription>

          <form onSubmit={handleSaveEdit} className="mt-4 space-y-3.5">
            <div>
              <Label>Full Name</Label>
              <Input
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>ITS Number</Label>
                <Input
                  value={editForm.its}
                  onChange={(e) => setEditForm({ ...editForm, its: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label>Gender</Label>
                <select
                  value={editForm.gender}
                  onChange={(e) => setEditForm({ ...editForm, gender: e.target.value as 'Male' | 'Female' })}
                  className="h-10 w-full rounded-xl border border-primary-900/12 bg-white px-3 text-xs dark:border-primary-100/12 dark:bg-primary-900/40"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Phone Number</Label>
                <Input
                  value={editForm.mobile}
                  onChange={(e) => setEditForm({ ...editForm, mobile: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label>Status</Label>
                <select
                  value={editForm.status}
                  onChange={(e) => setEditForm({ ...editForm, status: e.target.value as 'active' | 'inactive' })}
                  className="h-10 w-full rounded-xl border border-primary-900/12 bg-white px-3 text-xs dark:border-primary-100/12 dark:bg-primary-900/40"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div>
              <Label>Email</Label>
              <Input
                type="email"
                value={editForm.email}
                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                placeholder="optional"
              />
            </div>

            <div>
              <Label>Address</Label>
              <Input
                value={editForm.address}
                onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                placeholder="City, Area"
              />
            </div>

            <div className="pt-2 flex gap-2">
              <Button type="button" variant="outline" className="flex-1" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="brass" className="flex-1 shadow-glow" disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={deletingId !== null} onOpenChange={(open) => !open && setDeletingId(null)}>
        <DialogContent className="max-w-sm">
          <DialogTitle>Confirm Removal</DialogTitle>
          <DialogDescription>
            Are you sure you want to remove <strong>{deletingName}</strong> from Musaedeen? They will no longer be able to sign in.
          </DialogDescription>

          <div className="mt-5 flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setDeletingId(null)}>
              Cancel
            </Button>
            <Button variant="danger" className="flex-1" onClick={confirmDelete}>
              Remove
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
