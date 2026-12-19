import type { Prisma } from "@/generated/prisma/client";
import { startOfToday, startOfDaysFromNow } from "./dates";

export const MEMBERSHIP_TABS = ["active", "renewals", "overdue", "expired"] as const;
export type MembershipTab = (typeof MEMBERSHIP_TABS)[number];

export const RENEWAL_LOOKAHEAD_DAYS = 7;

export function renewalWindow(now: Date) {
  return {
    gte: startOfToday(now),
    lt: startOfDaysFromNow(RENEWAL_LOOKAHEAD_DAYS + 1, now),
  };
}

export function membershipOrderBy(tab: MembershipTab): Prisma.MembershipOrderByWithRelationInput[] {
  // A unique tie-breaker keeps equal names and renewal dates stable across pages.
  return tab === "renewals" || tab === "overdue"
    ? [{ nextRenewalDate: "asc" }, { id: "asc" }]
    : [{ member: { name: "asc" } }, { id: "asc" }];
}

export function membershipFilter(
  tab: MembershipTab,
  tenantId?: string,
  now = new Date()
): Prisma.MembershipWhereInput {
  if (tab === "active")
    return {
      tenantId,
      status: { in: ["ACTIVE", "DUE"] },
      nextRenewalDate: { gte: startOfToday(now) },
    };
  if (tab === "renewals")
    return {
      tenantId,
      status: { in: ["ACTIVE", "DUE"] },
      nextRenewalDate: renewalWindow(now),
    };
  if (tab === "overdue")
    return {
      tenantId,
      status: { in: ["ACTIVE", "DUE", "EXPIRED"] },
      nextRenewalDate: { lt: startOfToday(now) },
    };
  return { tenantId, status: { in: ["EXPIRED", "CANCELLED"] } };
}
