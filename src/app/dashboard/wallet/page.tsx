import { getProfile } from '@/app/actions/auth'
import { getMyWallet, getMyTransactions } from '@/app/actions/wallet'
import { redirect } from 'next/navigation'
import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Clock,
  TrendingUp,
  ShieldCheck,
  IndianRupee,
} from 'lucide-react'

export const metadata = { title: 'Wallet — UniGigs' }

const typeConfig: Record<
  string,
  { label: string; icon: React.ElementType; color: string; bg: string; sign: '+' | '-' }
> = {
  credit: { label: 'Credit', icon: ArrowDownLeft, color: 'text-emerald-600', bg: 'bg-emerald-500/10', sign: '+' },
  debit: { label: 'Debit', icon: ArrowUpRight, color: 'text-red-500', bg: 'bg-red-500/10', sign: '-' },
  escrow_hold: { label: 'Escrow Hold', icon: ShieldCheck, color: 'text-amber-600', bg: 'bg-amber-500/10', sign: '-' },
  escrow_release: { label: 'Escrow Release', icon: ShieldCheck, color: 'text-emerald-600', bg: 'bg-emerald-500/10', sign: '+' },
  commission: { label: 'Platform Fee', icon: TrendingUp, color: 'text-violet-500', bg: 'bg-violet-500/10', sign: '-' },
}

export default async function WalletPage() {
  const profile = await getProfile()
  if (!profile) redirect('/login')

  const [wallet, transactions] = await Promise.all([
    getMyWallet(),
    getMyTransactions(),
  ])

  const balance = wallet ? parseFloat(wallet.balance as string) : 0
  const escrowBalance = wallet ? parseFloat(wallet.escrowBalance as string) : 0
  const totalIn = transactions
    .filter((t) => ['credit', 'escrow_release'].includes(t.type))
    .reduce((s, t) => s + parseFloat(t.amount as string), 0)
  const totalOut = transactions
    .filter((t) => ['debit', 'escrow_hold', 'commission'].includes(t.type))
    .reduce((s, t) => s + parseFloat(t.amount as string), 0)

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Wallet</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Your earnings, escrow, and transaction history.
        </p>
      </div>

      {/* Balance cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        {/* Main balance */}
        <div className="sm:col-span-2 rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/10 via-indigo-500/5 to-background p-6 relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute -top-8 -right-8 w-36 h-36 bg-violet-500/10 rounded-full blur-2xl" />
          </div>
          <div className="relative">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-4">
              <Wallet className="w-4 h-4" />
              Available Balance
            </div>
            <div className="text-4xl font-bold tracking-tight flex items-end gap-1">
              <IndianRupee className="w-6 h-6 mb-1 text-violet-500" />
              <span>{balance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Ready to withdraw or use for payments
            </p>
          </div>
        </div>

        {/* Escrow */}
        <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-6">
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-4">
            <ShieldCheck className="w-4 h-4" />
            In Escrow
          </div>
          <div className="text-3xl font-bold tracking-tight flex items-end gap-1">
            <span className="text-lg text-amber-600 mb-0.5">₹</span>
            <span>{escrowBalance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Held securely until gig completion
          </p>
        </div>
      </div>

      {/* Summary row */}
      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-xl border border-border bg-card p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0">
            <ArrowDownLeft className="w-5 h-5 text-emerald-500" />
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Total Received</div>
            <div className="font-semibold text-emerald-600">
              +₹{totalIn.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-red-500/10 flex items-center justify-center shrink-0">
            <ArrowUpRight className="w-5 h-5 text-red-500" />
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Total Paid Out</div>
            <div className="font-semibold text-red-500">
              -₹{totalOut.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>
      </div>

      {/* Transaction history */}
      <div>
        <h2 className="text-lg font-semibold tracking-tight mb-4">Transaction History</h2>

        {transactions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-16 text-center">
            <Clock className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="font-semibold text-muted-foreground">No transactions yet</p>
            <p className="text-sm text-muted-foreground/70 mt-1">
              Transactions will appear here once you start a gig.
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">Type</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground hidden sm:table-cell">Note</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">Amount</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground hidden md:table-cell">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {transactions.map((tx) => {
                  const cfg = typeConfig[tx.type] ?? typeConfig.credit
                  const amount = parseFloat(tx.amount as string)
                  return (
                    <tr
                      key={tx.id}
                      className="hover:bg-muted/20 transition-colors"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-lg ${cfg.bg} flex items-center justify-center shrink-0`}>
                            <cfg.icon className={`w-4 h-4 ${cfg.color}`} />
                          </div>
                          <span className="font-medium">{cfg.label}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-muted-foreground hidden sm:table-cell">
                        {tx.note ?? '—'}
                      </td>
                      <td className={`px-5 py-4 text-right font-semibold ${cfg.sign === '+' ? 'text-emerald-600' : 'text-red-500'}`}>
                        {cfg.sign}₹{amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-5 py-4 text-right text-muted-foreground text-xs hidden md:table-cell">
                        {new Date(tx.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
