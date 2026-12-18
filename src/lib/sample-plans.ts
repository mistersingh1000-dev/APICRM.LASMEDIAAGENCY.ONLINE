/** Demo plans shown on the landing page until the admin adds real plans (and seeded from /admin/plans). */
export const SAMPLE_PLANS = [
  {
    id: "starter", name: "Starter", description: "Chhote business aur shuruaat ke liye",
    priceMonthly: 999, priceYearly: 9999, contactLimit: 2000, monthlyMessageLimit: 5000, popular: false,
    features: "1 WhatsApp number\nBulk campaigns\nTeam inbox (1 user)\nBasic chatbot (keyword replies)\nDelivery reports",
  },
  {
    id: "growth", name: "Growth", description: "Badhte business ke liye sabse best",
    priceMonthly: 2499, priceYearly: 24999, contactLimit: 10000, monthlyMessageLimit: 25000, popular: true,
    features: "AI auto-reply 24x7\nChatbot flow builder\nLead pipeline aur tags\nAutomation (welcome, follow-up)\nTeam inbox (3 users)\nMeta Ads leads sync",
  },
  {
    id: "pro", name: "Pro", description: "Agencies aur bade teams ke liye",
    priceMonthly: 4999, priceYearly: 49999, contactLimit: 50000, monthlyMessageLimit: 100000, popular: false,
    features: "Sab Growth features\nAI lead scoring\nUnlimited automations\nTeam inbox (10 users)\nAPI aur webhooks\nPriority support",
  },
];
