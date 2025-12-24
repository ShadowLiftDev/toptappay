export const COL = {
  orgs: "orgs",
  roles: (orgId: string) => `orgs/${orgId}/roles`,
  referrers: "referrers",
  referrals: "referrals",
} as const;