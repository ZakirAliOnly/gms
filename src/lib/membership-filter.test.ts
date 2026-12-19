import assert from "node:assert/strict";
import { test } from "node:test";
import { membershipFilter, membershipOrderBy, MEMBERSHIP_TABS } from "./membership-filter";

test("renewals include today through day seven in Karachi across a year boundary", () => {
  const now = new Date("2026-12-24T19:00:00Z");
  assert.deepEqual(membershipFilter("renewals", "gym", now), {
    tenantId: "gym",
    status: { in: ["ACTIVE", "DUE"] },
    nextRenewalDate: {
      gte: new Date("2026-12-24T19:00:00Z"),
      lt: new Date("2027-01-01T19:00:00Z"),
    },
  });
});

test("every membership tab breaks pagination ties with the unique membership ID", () => {
  for (const tab of MEMBERSHIP_TABS) {
    const primary =
      tab === "renewals" || tab === "overdue"
        ? { nextRenewalDate: "asc" }
        : { member: { name: "asc" } };
    assert.deepEqual(membershipOrderBy(tab), [primary, { id: "asc" }]);
  }
});
