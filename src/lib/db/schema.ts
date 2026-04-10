import {
  pgTable,
  uuid,
  text,
  numeric,
  boolean,
  timestamp,
  smallint,
  unique,
  integer,
} from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'

// ─── USERS ─────────────────────────────────────────────────────────────────
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  fullName: text('full_name').notNull(),
  role: text('role', { enum: ['student', 'client'] }).notNull(),
  university: text('university'),
  bio: text('bio'),
  skills: text('skills').array(),
  avatarUrl: text('avatar_url'),
  website: text('website'),
  emailVerified: boolean('email_verified').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

// ─── GIGS ───────────────────────────────────────────────────────────────────
export const gigs = pgTable('gigs', {
  id: uuid('id').primaryKey().defaultRandom(),
  clientId: uuid('client_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  description: text('description').notNull(),
  category: text('category', {
    enum: ['web_dev', 'design', 'writing', 'video', 'marketing', 'data', 'tutoring', 'other'],
  }).notNull(),
  budget: numeric('budget', { precision: 10, scale: 2 }).notNull(),
  deadline: text('deadline'),
  status: text('status', {
    enum: ['open', 'in_progress', 'completed', 'cancelled'],
  })
    .notNull()
    .default('open'),
  skillsRequired: text('skills_required').array(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

// ─── APPLICATIONS ───────────────────────────────────────────────────────────
export const applications = pgTable(
  'applications',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    gigId: uuid('gig_id')
      .notNull()
      .references(() => gigs.id, { onDelete: 'cascade' }),
    studentId: uuid('student_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    coverLetter: text('cover_letter').notNull(),
    status: text('status', { enum: ['pending', 'accepted', 'rejected'] })
      .notNull()
      .default('pending'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (t) => [unique().on(t.gigId, t.studentId)]
)

// ─── MESSAGES ───────────────────────────────────────────────────────────────
export const messages = pgTable('messages', {
  id: uuid('id').primaryKey().defaultRandom(),
  senderId: uuid('sender_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  receiverId: uuid('receiver_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  content: text('content').notNull(),
  read: boolean('read').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

// ─── REVIEWS ────────────────────────────────────────────────────────────────
export const reviews = pgTable(
  'reviews',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    reviewerId: uuid('reviewer_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    revieweeId: uuid('reviewee_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    gigId: uuid('gig_id')
      .notNull()
      .references(() => gigs.id, { onDelete: 'cascade' }),
    rating: smallint('rating').notNull(),
    comment: text('comment'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => [unique().on(t.reviewerId, t.gigId)]
)

// ─── WALLETS ────────────────────────────────────────────────────────────────
export const wallets = pgTable('wallets', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id')
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: 'cascade' }),
  balance: numeric('balance', { precision: 12, scale: 2 }).notNull().default('0'),
  escrowBalance: numeric('escrow_balance', { precision: 12, scale: 2 }).notNull().default('0'),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

// ─── TRANSACTIONS ───────────────────────────────────────────────────────────
export const transactions = pgTable('transactions', {
  id: uuid('id').primaryKey().defaultRandom(),
  walletId: uuid('wallet_id')
    .notNull()
    .references(() => wallets.id),
  type: text('type', {
    enum: ['credit', 'debit', 'escrow_hold', 'escrow_release', 'commission'],
  }).notNull(),
  amount: numeric('amount', { precision: 12, scale: 2 }).notNull(),
  note: text('note'),
  razorpayPaymentId: text('razorpay_payment_id'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

// ─── ESCROW ─────────────────────────────────────────────────────────────────
export const escrow = pgTable('escrow', {
  id: uuid('id').primaryKey().defaultRandom(),
  gigId: uuid('gig_id')
    .notNull()
    .unique()
    .references(() => gigs.id),
  clientId: uuid('client_id')
    .notNull()
    .references(() => users.id),
  studentId: uuid('student_id').references(() => users.id),
  totalAmount: numeric('total_amount', { precision: 12, scale: 2 }).notNull(),
  commissionRate: numeric('commission_rate', { precision: 4, scale: 2 }).notNull().default('10.00'),
  status: text('status', { enum: ['held', 'released', 'refunded'] })
    .notNull()
    .default('held'),
  razorpayOrderId: text('razorpay_order_id'),
  razorpayPaymentId: text('razorpay_payment_id'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  releasedAt: timestamp('released_at'),
})

// ─── EMAIL QUEUE ─────────────────────────────────────────────────────────────
export const emailQueue = pgTable('email_queue', {
  id: uuid('id').primaryKey().defaultRandom(),
  recipientEmail: text('recipient_email').notNull(),
  template: text('template').notNull(),
  payload: text('payload'), // JSON string
  status: text('status', { enum: ['pending', 'sent', 'failed'] })
    .notNull()
    .default('pending'),
  attempts: integer('attempts').notNull().default(0),
  lastAttemptedAt: timestamp('last_attempted_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

// ─── RELATIONS ───────────────────────────────────────────────────────────────
export const usersRelations = relations(users, ({ many, one }) => ({
  gigsAsClient: many(gigs),
  applications: many(applications),
  sentMessages: many(messages, { relationName: 'sender' }),
  receivedMessages: many(messages, { relationName: 'receiver' }),
  reviewsGiven: many(reviews, { relationName: 'reviewer' }),
  reviewsReceived: many(reviews, { relationName: 'reviewee' }),
  wallet: one(wallets, { fields: [users.id], references: [wallets.userId] }),
}))

export const gigsRelations = relations(gigs, ({ one, many }) => ({
  client: one(users, { fields: [gigs.clientId], references: [users.id] }),
  applications: many(applications),
  escrow: one(escrow, { fields: [gigs.id], references: [escrow.gigId] }),
}))

export const applicationsRelations = relations(applications, ({ one }) => ({
  gig: one(gigs, { fields: [applications.gigId], references: [gigs.id] }),
  student: one(users, { fields: [applications.studentId], references: [users.id] }),
}))

export const messagesRelations = relations(messages, ({ one }) => ({
  sender: one(users, {
    fields: [messages.senderId],
    references: [users.id],
    relationName: 'sender',
  }),
  receiver: one(users, {
    fields: [messages.receiverId],
    references: [users.id],
    relationName: 'receiver',
  }),
}))

export const walletsRelations = relations(wallets, ({ one, many }) => ({
  user: one(users, { fields: [wallets.userId], references: [users.id] }),
  transactions: many(transactions),
}))

export const transactionsRelations = relations(transactions, ({ one }) => ({
  wallet: one(wallets, { fields: [transactions.walletId], references: [wallets.id] }),
}))

// ─── TYPE EXPORTS ─────────────────────────────────────────────────────────────
export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert
export type Gig = typeof gigs.$inferSelect
export type NewGig = typeof gigs.$inferInsert
export type Application = typeof applications.$inferSelect
export type Message = typeof messages.$inferSelect
export type Wallet = typeof wallets.$inferSelect
export type Transaction = typeof transactions.$inferSelect
export type Escrow = typeof escrow.$inferSelect

// ─── HELPER TYPES ─────────────────────────────────────────────────────────────
export type UserRole = 'student' | 'client'
export type GigStatus = 'open' | 'in_progress' | 'completed' | 'cancelled'
export type ApplicationStatus = 'pending' | 'accepted' | 'rejected'
export type GigCategory =
  | 'web_dev'
  | 'design'
  | 'writing'
  | 'video'
  | 'marketing'
  | 'data'
  | 'tutoring'
  | 'other'

export type ActionState = {
  error?: string
  success?: string
}
