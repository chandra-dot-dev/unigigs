'use server'

import { db } from '@/lib/db'
import { wallets, transactions } from '@/lib/db/schema'
import { eq, desc } from 'drizzle-orm'
import { requireUser } from '@/lib/dal'

export async function getMyWallet() {
  const user = await requireUser()

  const [wallet] = await db
    .select()
    .from(wallets)
    .where(eq(wallets.userId, user.id))
    .limit(1)

  return wallet ?? null
}

export async function getMyTransactions() {
  const user = await requireUser()

  // Get wallet first
  const [wallet] = await db
    .select({ id: wallets.id })
    .from(wallets)
    .where(eq(wallets.userId, user.id))
    .limit(1)

  if (!wallet) return []

  const txs = await db
    .select()
    .from(transactions)
    .where(eq(transactions.walletId, wallet.id))
    .orderBy(desc(transactions.createdAt))
    .limit(50)

  return txs
}
