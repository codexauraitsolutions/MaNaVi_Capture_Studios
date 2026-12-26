// src/lib/accounts.ts — choices and validation shared by the Accounts page and API
import { SERVICES } from '@/lib/services'

export type Direction = 'in' | 'out'
export type TxnStatus = 'paid' | 'pending'

export interface TransactionInput {
  direction:  Direction
  status:     TxnStatus
  amount:     number
  txn_date:   string
  category:   string
  service:    string
  party:      string
  method:     string
  reference:  string
  notes:      string
  booking_id: string | null
}
export interface Transaction extends TransactionInput { id: string; created_by: string; created_at: string }
export interface AccountBooking { id: string; couple_name: string; event_type: string; event_date: string }

export const EQUIPMENT = 'Equipment Purchase'

/** Money Out: the first dropdown picks the type, the second one the item inside it */
export const EXPENSES: Record<string, string[]> = {
  'Event Team':        ['Photographer / Videographer', 'Drone Operator', 'Editor', 'Assistant / Crew'],
  [EQUIPMENT]:         ['Camera Body', 'Lens', 'Light', 'Gimbal', 'Drone', 'Tripod / Stand', 'Mic / Audio', 'Memory Card', 'Hard Disk / SSD', 'Battery / Charger', 'Monitor', 'Computer / Laptop', 'Bag / Accessories', 'Other Equipment'].map(x => `${x} Purchase`),
  'Rent & Repairs':    ['Camera / Lens Rent', 'Light Rent', 'Drone Rent', 'Equipment Rent', 'Repairs', 'Equipment Insurance'],
  'Shoot Expenses':    ['Travel / Fuel', 'Food / Stay', 'Album / Printing', 'Location / Permission', 'Props / Decoration'],
  'Studio & Office':   ['Studio Rent / Bills', 'Electricity / Internet', 'Furniture / Interior', 'Software / Storage', 'Marketing', 'Salary'],
  'Finance & Others':  ['EMI / Loan', 'Tax / Fees', 'Refund to Client', 'Other Expense'],
}
// Entries saved before the item list existed used this general name
const OLD_CATEGORIES = [EQUIPMENT]

export const CATEGORIES: Record<Direction, string[]> = {
  in:  ['Booking Advance', 'Part Payment', 'Final Payment', 'Album / Prints', 'Extra Hours / Add-on', 'Editing Work', 'Equipment Rental Income', 'Old Equipment Sale', 'Other Income'],
  out: [...Object.values(EXPENSES).flat(), ...OLD_CATEGORIES],
}
export const expenseType = (category: string) =>
  Object.keys(EXPENSES).find(t => t === category || EXPENSES[t].includes(category)) ?? 'Finance & Others'

const CAMERA = ['Sony', 'Canon', 'Nikon', 'Fujifilm', 'Panasonic', 'Blackmagic', 'RED', 'GoPro', 'DJI']
const BRANDS: Record<string, string[]> = {
  'Camera Body Purchase':       CAMERA,
  'Lens Purchase':              ['Sony', 'Canon', 'Nikon', 'Sigma', 'Tamron', 'Fujifilm', 'Zeiss', 'Samyang', 'Viltrox', 'Tokina'],
  'Light Purchase':             ['Godox', 'Aputure', 'Amaran', 'Nanlite', 'Digitek', 'Profoto', 'Simpex'],
  'Gimbal Purchase':            ['DJI', 'Zhiyun', 'Moza', 'FeiyuTech', 'Hohem'],
  'Drone Purchase':             ['DJI', 'Autel'],
  'Tripod / Stand Purchase':    ['Manfrotto', 'Benro', 'Digitek', 'Simpex', 'Libec', 'E-Image'],
  'Mic / Audio Purchase':       ['Rode', 'DJI', 'Sennheiser', 'Hollyland', 'Zoom', 'Boya', 'Saramonic', 'Shure'],
  'Memory Card Purchase':       ['SanDisk', 'Sony', 'Lexar', 'Samsung', 'ProGrade'],
  'Hard Disk / SSD Purchase':   ['Seagate', 'WD', 'Samsung', 'SanDisk', 'LaCie', 'Crucial'],
  'Battery / Charger Purchase': ['Sony', 'Canon', 'Nikon', 'DJI', 'Godox', 'Digitek', 'SmallRig'],
  'Monitor Purchase':           ['Atomos', 'Feelworld', 'SmallHD', 'Portkeys', 'BenQ', 'LG', 'Dell'],
  'Computer / Laptop Purchase': ['Apple', 'Dell', 'HP', 'Lenovo', 'Asus', 'Acer', 'MSI', 'Custom PC'],
  'Bag / Accessories Purchase': ['SmallRig', 'Lowepro', 'Manfrotto', 'Vanguard', 'Tilta'],
}
export const brandsFor = (category: string) => BRANDS[category] ?? []

/** What was bought is kept as the first line of the notes, so no extra database column is needed */
export function joinItem(brand: string, model: string, notes: string) {
  const item = `${brand} ${model}`.trim().replace(/\s+/g, ' ')
  return item ? `Item: ${item}${notes.trim() ? `\n${notes.trim()}` : ''}` : notes
}
export function splitItem(category: string, notes: string) {
  const m = expenseType(category) === EQUIPMENT ? notes.match(/^Item: (.*)(?:\r?\n([\s\S]*))?$/) : null
  if (!m) return { brand: '', model: '', notes }
  const brand = brandsFor(category).find(b => m[1] === b || m[1].startsWith(`${b} `)) ?? ''
  return { brand, model: m[1].slice(brand.length).trim(), notes: m[2] ?? '' }
}
export const METHODS = ['UPI', 'Cash', 'Bank Transfer', 'Card', 'Cheque', 'Other']

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

/** Cleans a request body; returns an error message when something is wrong */
export function parseTransaction(body: Record<string, unknown>): { value: TransactionInput } | { error: string } {
  const direction = body.direction
  if (direction !== 'in' && direction !== 'out') return { error: 'Choose money in or money out' }
  const status = body.status ?? 'paid'
  if (status !== 'paid' && status !== 'pending') return { error: 'Choose paid or pending' }
  const amount = Math.round(Number(body.amount) * 100) / 100
  if (!Number.isFinite(amount) || amount <= 0 || amount > 9_999_999_999) return { error: 'Enter an amount above zero' }
  const txn_date = text(body.txn_date, 10)
  const parsed = new Date(`${txn_date}T00:00:00Z`)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(txn_date) || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== txn_date) return { error: 'Enter a valid date' }
  const category = text(body.category, 80)
  if (!CATEGORIES[direction].includes(category)) return { error: 'Choose a category' }
  const service = text(body.service, 40)
  if (service && !SERVICES.some(s => s.slug === service)) return { error: 'Unknown service' }
  const booking_id = text(body.booking_id, 36) || null
  if (booking_id && !/^[0-9a-f-]{36}$/i.test(booking_id)) return { error: 'Unknown booking' }

  return { value: {
    direction, status, amount, txn_date, category, service, booking_id,
    party: text(body.party, 120), method: text(body.method, 40), reference: text(body.reference, 120), notes: text(body.notes, 1000),
  } }
}

/** Totals: received and spent count only paid entries; pending ones are money still due */
export function totals(rows: Pick<Transaction, 'direction' | 'status' | 'amount'>[]) {
  const sum = (d: Direction, s: TxnStatus) => rows.reduce((t, r) => r.direction === d && r.status === s ? t + Math.round(Number(r.amount) * 100) : t, 0) / 100
  const received = sum('in', 'paid'), spent = sum('out', 'paid')
  return { received, spent, net: Math.round((received - spent) * 100) / 100, toReceive: sum('in', 'pending'), toPay: sum('out', 'pending') }
}

export interface Tracking<T> { key: string; booking_id: string | null; name: string; rows: T[] }

/**
 * One group per event. Entries linked to a booking go together; unlinked ones are
 * matched by the name typed on them, and entries with neither by category.
 * Equipment bought for the studio is one group, whichever shop it came from.
 * Rows inside a group run oldest to newest.
 */
export function groupEntries<T extends Pick<Transaction, 'direction' | 'booking_id' | 'party' | 'category' | 'txn_date' | 'created_at'>>(
  rows: T[], bookings: Pick<AccountBooking, 'id' | 'couple_name'>[],
): Tracking<T>[] {
  const groups = new Map<string, Tracking<T>>()
  for (const r of rows) {
    const booking = bookings.find(b => b.id === r.booking_id)
    const party = r.party.trim().replace(/\s+/g, ' ')
    const equipment = r.direction === 'out' && expenseType(r.category) === EQUIPMENT
    const key = booking ? `b:${booking.id}` : equipment ? 'equipment' : party ? `p:${party.toLowerCase()}` : `c:${r.category}`
    const g = groups.get(key) ?? { key, booking_id: booking?.id ?? null, name: booking?.couple_name ?? (equipment ? 'Equipment Purchases' : party || r.category), rows: [] }
    g.rows.push(r)
    groups.set(key, g)
  }
  const at = (r: T) => `${r.txn_date} ${r.created_at}`
  groups.forEach(g => g.rows.sort((a, b) => at(a).localeCompare(at(b))))
  return [...groups.values()].sort((a, b) => at(b.rows[b.rows.length - 1]).localeCompare(at(a.rows[a.rows.length - 1])))
}
