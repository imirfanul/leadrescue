import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

// Only subscription data and aggregate audit counts belong here.
export const accounts = sqliteTable('accounts', {
  owner: text('owner').primaryKey(),
  revision: integer('revision').notNull(),
  state: text('state').notNull(),
})
