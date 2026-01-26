import { relations } from "drizzle-orm";
import {
  users,
  groups,
  groupMembers,
  expenses,
  expenseSplits,
  settlements,
  balances,
  refreshTokens,
} from "./schema.js";

/* ============================
   USERS
============================ */

export const usersRelations = relations(users, ({ many }) => ({
  groupMemberships: many(groupMembers),
  expensesPaid: many(expenses),
  expenseSplits: many(expenseSplits),
  settlementsSent: many(settlements, {
    relationName: "settlements_from_user",
  }),
  settlementsReceived: many(settlements, {
    relationName: "settlements_to_user",
  }),
  balancesWith: many(balances, {
    relationName: "balances_user",
  }),
  balancesAgainst: many(balances, {
    relationName: "balances_with_user",
  }),
  refreshTokens: many(refreshTokens),
}));

/* ============================
   GROUPS
============================ */

export const groupsRelations = relations(groups, ({ many, one }) => ({
  members: many(groupMembers),
  expenses: many(expenses),
  settlements: many(settlements),
  creator: one(users, {
    fields: [groups.createdBy],
    references: [users.id],
  }),
}));

/* ============================
   GROUP MEMBERS
============================ */

export const groupMembersRelations = relations(groupMembers, ({ one }) => ({
  group: one(groups, {
    fields: [groupMembers.groupId],
    references: [groups.id],
  }),
  user: one(users, {
    fields: [groupMembers.userId],
    references: [users.id],
  }),
}));

/* ============================
   EXPENSES
============================ */

export const expensesRelations = relations(expenses, ({ one, many }) => ({
  group: one(groups, {
    fields: [expenses.groupId],
    references: [groups.id],
  }),
  payer: one(users, {
    fields: [expenses.paidBy],
    references: [users.id],
  }),
  splits: many(expenseSplits),
}));

/* ============================
   EXPENSE SPLITS
============================ */

export const expenseSplitsRelations = relations(expenseSplits, ({ one }) => ({
  expense: one(expenses, {
    fields: [expenseSplits.expenseId],
    references: [expenses.id],
  }),
  user: one(users, {
    fields: [expenseSplits.userId],
    references: [users.id],
  }),
}));

/* ============================
   SETTLEMENTS
============================ */

export const settlementsRelations = relations(settlements, ({ one }) => ({
  fromUser: one(users, {
    fields: [settlements.fromUserId],
    references: [users.id],
    relationName: "settlements_from_user",
  }),
  toUser: one(users, {
    fields: [settlements.toUserId],
    references: [users.id],
    relationName: "settlements_to_user",
  }),
  group: one(groups, {
    fields: [settlements.groupId],
    references: [groups.id],
  }),
}));

/* ============================
   BALANCES (CACHE / OPTIONAL)
============================ */

export const balancesRelations = relations(balances, ({ one }) => ({
  user: one(users, {
    fields: [balances.userId],
    references: [users.id],
    relationName: "balances_user",
  }),
  withUser: one(users, {
    fields: [balances.withUserId],
    references: [users.id],
    relationName: "balances_with_user",
  }),
}));

/* ============================
   REFRESH TOKENS
============================ */

export const refreshTokensRelations = relations(refreshTokens, ({ one }) => ({
  user: one(users, {
    fields: [refreshTokens.userId],
    references: [users.id],
  }),
}));


// export relation types

/* ============================
   USERS
============================ */

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

/* ============================
   GROUPS
============================ */

export type Group = typeof groups.$inferSelect;
export type NewGroup = typeof groups.$inferInsert;

/* ============================
   GROUP MEMBERS
============================ */

export type GroupMember = typeof groupMembers.$inferSelect;
export type NewGroupMember = typeof groupMembers.$inferInsert;

/* ============================
   EXPENSES
============================ */

export type Expense = typeof expenses.$inferSelect;
export type NewExpense = typeof expenses.$inferInsert;

/* ============================
   EXPENSE SPLITS
============================ */

export type ExpenseSplit = typeof expenseSplits.$inferSelect;
export type NewExpenseSplit = typeof expenseSplits.$inferInsert;

/* ============================
   SETTLEMENTS
============================ */

export type Settlement = typeof settlements.$inferSelect;
export type NewSettlement = typeof settlements.$inferInsert;

/* ============================
   BALANCES (CACHE)
============================ */

export type Balance = typeof balances.$inferSelect;
export type NewBalance = typeof balances.$inferInsert;

/* ============================
   REFRESH TOKENS
============================ */

export type RefreshToken = typeof refreshTokens.$inferSelect;
export type NewRefreshToken = typeof refreshTokens.$inferInsert;
