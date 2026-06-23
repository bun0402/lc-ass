import { pgTable, text, timestamp, boolean, integer, uuid } from 'drizzle-orm/pg-core'

export const users = pgTable('users', {
  id: uuid('id').primaryKey(),
  email: text('email').notNull(),
  name: text('name').notNull().default(''),
  role: text('role').notNull().default('user'), // user | la | admin
  laId: uuid('la_id'),
  lastLoginAt: timestamp('last_login_at').defaultNow(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const las = pgTable('las', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  major: text('major').notNull(),
  expertise: text('expertise').notNull(),
  bio: text('bio').default(''),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const shifts = pgTable('shifts', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  type: text('type').notNull(), // spring|autumn|temp_spring|temp_autumn
  startDate: timestamp('start_date').notNull(),
  endDate: timestamp('end_date').notNull(),
  isActive: boolean('is_active').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const shiftAssignments = pgTable('shift_assignments', {
  id: uuid('id').primaryKey().defaultRandom(),
  shiftId: uuid('shift_id').notNull().references(() => shifts.id, { onDelete: 'cascade' }),
  laId: uuid('la_id').notNull().references(() => las.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const consultations = pgTable('consultations', {
  id: uuid('id').primaryKey().defaultRandom(),
  studentName: text('student_name').notNull(),
  faculty: text('faculty').notNull(),
  location: text('location').notNull(),
  category: text('category').notNull(),
  detail: text('detail').default(''),
  status: text('status').notNull().default('waiting'), // waiting|in_progress|completed|cancelled
  assignedLaId: uuid('assigned_la_id').references(() => las.id),
  ratingToken: uuid('rating_token').defaultRandom(),
  ratingSubmitted: boolean('rating_submitted').notNull().default(false),
  completedAt: timestamp('completed_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export const ratings = pgTable('ratings', {
  id: uuid('id').primaryKey().defaultRandom(),
  consultationId: uuid('consultation_id').notNull().references(() => consultations.id, { onDelete: 'cascade' }),
  laId: uuid('la_id').notNull().references(() => las.id),
  stars: integer('stars').notNull(),
  comment: text('comment').default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})
