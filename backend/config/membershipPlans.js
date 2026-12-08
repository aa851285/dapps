
export const TRIAL_HOURS = 72;

export const MEMBERSHIP_PLANS = {
  free: {
    id: "free",
    name: "LAST LINK Free",
    rank: 0,
    priceMonthlyCents: 0,

    canRegister: true,
    canCreateProfile: true,
    canBrowseProfiles: true,
    canLikeProfiles: true,
    canMatch: true,

    dailyLikes: 10,
    dailySuperLikes: 0,
    messaging: false,
    maxMessagingContacts: 0,

    seeLikes: false,
    advancedFilters: false,
    readReceipts: false,
    priorityDiscovery: false,

    dailyAI: 3,
    monthlyBoosts: 0,
  },

  plus: {
    id: "plus",
    name: "LAST LINK Plus",
    rank: 1,
    priceMonthlyCents: 1996,

    canRegister: true,
    canCreateProfile: true,
    canBrowseProfiles: true,
    canLikeProfiles: true,
    canMatch: true,

    dailyLikes: null,
    dailySuperLikes: 3,
    messaging: true,
    maxMessagingContacts: 5,

    // Client has moved this feature to VIP.
    seeLikes: false,

    advancedFilters: true,
    readReceipts: true,
    priorityDiscovery: false,

    dailyAI: 30,
    monthlyBoosts: 1,
  },

  vip: {
    id: "vip",
    name: "LAST LINK VIP",
    rank: 2,
    priceMonthlyCents: 4999,

    canRegister: true,
    canCreateProfile: true,
    canBrowseProfiles: true,
    canLikeProfiles: true,
    canMatch: true,

    dailyLikes: null,
    dailySuperLikes: 10,
    messaging: true,
    maxMessagingContacts: null,

    // VIP exclusive
    seeLikes: true,

    advancedFilters: true,
    readReceipts: true,
    priorityDiscovery: true,

    dailyAI: 100,
    monthlyBoosts: 5,
  },
};
