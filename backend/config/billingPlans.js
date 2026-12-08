
export const BILLING_CURRENCY = "USD";

export const BILLING_PLANS = {
  plus_monthly: {
    code: "plus_monthly",
    name: "LAST LINK Plus",
    tier: "plus",
    interval: "month",
    intervalCount: 1,
    priceCents: 1996,
  },

  plus_yearly: {
    code: "plus_yearly",
    name: "LAST LINK Plus",
    tier: "plus",
    interval: "year",
    intervalCount: 1,
    priceCents: null,
  },

  vip_monthly: {
    code: "vip_monthly",
    name: "LAST LINK VIP",
    tier: "vip",
    interval: "month",
    intervalCount: 1,
    priceCents: 4999,
  },

  vip_yearly: {
    code: "vip_yearly",
    name: "LAST LINK VIP",
    tier: "vip",
    interval: "year",
    intervalCount: 1,
    priceCents: null,
  },
};

export function getPublicBillingPlans() {
  return Object.values(BILLING_PLANS).map((plan) => ({
    ...plan,
    currency: BILLING_CURRENCY,
    checkoutAvailable: false,
  }));
}
