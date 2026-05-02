/**
 * API Endpoints Constants
 * Centralized endpoint definitions for the API
 */

export const API_ENDPOINTS = {
  // ==================== AUTHENTICATION ====================
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    REFRESH_TOKEN: '/auth/refresh',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
    CHANGE_PASSWORD: '/auth/change-password',
  },

  // ==================== USER PROFILE ====================
  PROFILE: {
    GET: '/user/me',
    UPDATE: '/profile',
    CHANGE_PASSWORD: '/auth/change-password',
  },

  // ==================== USER MANAGEMENT ====================
  USERS: {
    LIST: '/users',
    GET: (id: string) => `/users/${id}`,
    CREATE: '/users',
    UPDATE: (id: string) => `/users/${id}`,
    DELETE: (id: string) => `/users/${id}`,
    ROLES: (id: string) => `/users/${id}/roles`,
    CLAIMS: (id: string) => `/users/${id}/claims`,
    RESET_PASSWORD: (id: string) => `/users/${id}/reset-password`,
  },

  // ==================== AUDIT LOGS ====================
  AUDIT: {
    LIST: '/audit',
    GET_BY_INVOICE: (invoiceId: string) => `/audit/invoice/${invoiceId}`,
  },

  // ==================== SUPPORT ====================
  SUPPORT: {
    LIST: '/admin/support',
    GET: (id: string) => `/support-tickets/${encodeURIComponent(id)}`,
    TICKET_DETAIL: (id: string) => `/support-tickets/${encodeURIComponent(id)}`,
    TICKET_MESSAGES: (id: string) =>
      `/support-tickets/${encodeURIComponent(id)}/messages`,
    UPDATE: (id: string) => `/admin/support/${encodeURIComponent(id)}`,
    JOIN: (id: string) => `/admin/support/${encodeURIComponent(id)}/join`,
  },

  // ==================== FEEDBACK ====================
  FEEDBACK: {
    LIST: '/admin/feedback',
    UPDATE_STATUS: (id: string) =>
      `/admin/feedback/${encodeURIComponent(id)}/status`,
  },

  // ==================== KYC MANAGEMENT ====================
  ADMIN_KYC: {
    REQUEST_LIST: '/kyc/admin/requests',
    APPROVE: (userId: string) => `/kyc/admin/${encodeURIComponent(userId)}/approve`,
    REJECT: (userId: string) => `/kyc/admin/${encodeURIComponent(userId)}/reject`,
  },

  // ==================== COMMISSIONS & DIVIDENDS ====================
  ADMIN_COMMISSIONS: {
    CONFIG: '/commissions/config',
    UPDATE_CONFIG: (eventType: string) => `/commissions/config/${encodeURIComponent(eventType)}`,
  },

  ADMIN_DIVIDENDS: {
    DISTRIBUTE: '/admin/dividends/distribute',
  },

  // ==================== REDEMPTION ====================
  ADMIN_REDEMPTIONS: {
    LIST: '/admin/redemptions',
    UPDATE: (id: string) => `/admin/redemptions/${encodeURIComponent(id)}`,
    COMPLETE: (id: string) => `/admin/redemptions/${encodeURIComponent(id)}/complete`,
  },

  // ==================== IMAGES ====================
  IMAGES: {
    PRESIGNED: '/images/presigned-url',
  },

  // ==================== ADMIN USERS ====================
  ADMIN_USERS: {
    LIST: '/admin/users',
    UPDATE_STATUS: (id: string) => `/admin/users/${id}/status`,
  },

  // ==================== ADMIN ACCOUNTS ====================
  ADMIN_ACCOUNTS: {
    INFO: (id: string) => `/admin/accounts/${id}/info`,
  },

  // ==================== ADMIN TESTING ====================
  ADMIN_TESTING: {
    APP_TRADE: '/admin/admin/app-trade',
    LIQUIDATE_POSITION: '/admin/admin/position/liquidate',
    SEND_WS_MESSAGE: '/admin/admin/websocket/send-message',
  },

  // ==================== ADMIN PAYMENT ====================
  ADMIN_PAYMENT: {
    TRANSACTION_LIST: '/admin/transaction',
    UPDATE_WITHDRAW_STATUS: (transactionId: string) => `/admin/withdraw/${encodeURIComponent(transactionId)}/status`,
    SWEEP_FUNDS: '/admin/sweep-funds',
  },

  // ==================== ADMIN ASSETS ====================
  ADMIN_ASSETS: {
    LIST: '/admin/assets',
    CREATE: '/admin/assets',
    UPDATE: (id: string) => `/admin/assets/${encodeURIComponent(id)}`,
    APPROVE: (id: string) => `/admin/assets/${encodeURIComponent(id)}/approve`,
    RELOAD_CONFIG: '/admin/assets/config/reload',
    ONBOARDING_REVIEW: (id: string) => `/admin/assets/${encodeURIComponent(id)}/onboarding/review`,
  },

  // ==================== ADMIN ONBOARDING ====================
  ADMIN_ONBOARDING: {
    LIST: '/admin/onboarding',
    UPDATE_STATUS: (id: string) => `/admin/onboarding/${encodeURIComponent(id)}/status`,
    TOKENIZE: (id: string) => `/admin/onboarding/${encodeURIComponent(id)}/tokenize`,
  },

  // ==================== FAQ ====================
  FAQ: {
    LIST: '/antd/faqs',
    GET: (id: string) => `/antd/faqs/${id}`,
    FEATURED: '/antd/faqs/featured',
    STATISTICS: '/antd/faqs/statistics',
  },

  // ==================== DASHBOARD (LEGACY QUERY COMPAT) ====================
  DASHBOARD: {
    TASKS: {
      LIST: '/antd/tasks',
      GET: (id: string) => `/antd/tasks/${id}`,
      CREATE: '/antd/tasks',
      UPDATE: (id: string) => `/antd/tasks/${id}`,
      DELETE: (id: string) => `/antd/tasks/${id}`,
    },
    PROJECTS: {
      LIST: '/antd/projects',
      GET: (id: string) => `/antd/projects/${id}`,
      CREATE: '/antd/projects',
      UPDATE: (id: string) => `/antd/projects/${id}`,
      DELETE: (id: string) => `/antd/projects/${id}`,
    },
    CLIENTS: {
      LIST: '/antd/clients',
      GET: (id: string) => `/antd/clients/${id}`,
      CREATE: '/antd/clients',
      UPDATE: (id: string) => `/antd/clients/${id}`,
      DELETE: (id: string) => `/antd/clients/${id}`,
    },
    CAMPAIGN_ADS: {
      LIST: '/antd/campaigns/ads',
      GET: (id: string) => `/antd/campaigns/ads/${id}`,
      CREATE: '/antd/campaigns/ads',
      UPDATE: (id: string) => `/antd/campaigns/ads/${id}`,
      DELETE: (id: string) => `/antd/campaigns/ads/${id}`,
    },
    SELLERS: {
      LIST: '/antd/sellers',
      TOP: '/antd/sellers/top',
      GET: (id: string) => `/antd/sellers/${id}`,
      CREATE: '/antd/sellers',
      UPDATE: (id: string) => `/antd/sellers/${id}`,
      DELETE: (id: string) => `/antd/sellers/${id}`,
    },
    PRODUCTS: {
      LIST: '/antd/products',
      TOP: '/antd/products/top',
      CATEGORIES: '/antd/products/categories',
      GET: (id: string) => `/antd/products/${id}`,
      CREATE: '/antd/products',
      UPDATE: (id: string) => `/antd/products/${id}`,
      DELETE: (id: string) => `/antd/products/${id}`,
    },
    ORDERS: {
      LIST: '/antd/orders',
      RECENT: '/antd/orders/recent',
      GET: (id: string) => `/antd/orders/${id}`,
      CREATE: '/antd/orders',
      UPDATE: (id: string) => `/antd/orders/${id}`,
      DELETE: (id: string) => `/antd/orders/${id}`,
    },
    SOCIAL_MEDIA_ACTIVITIES: {
      LIST: '/antd/social/activities',
      GET: (id: string) => `/antd/social/activities/${id}`,
    },
    SOCIAL_MEDIA_STATS: {
      LIST: '/antd/social/stats',
      GET: (id: string) => `/antd/social/stats/${id}`,
    },
    SCHEDULED_POSTS: {
      LIST: '/antd/social/scheduled-posts',
      GET: (id: string) => `/antd/social/scheduled-posts/${id}`,
    },
    COURSES: {
      LIST: '/antd/courses',
      GET: (id: string) => `/antd/courses/${id}`,
    },
    RECOMMENDED_COURSES: {
      LIST: '/antd/courses/recommended',
      GET: (id: string) => `/antd/courses/recommended/${id}`,
    },
    EXAMS: {
      LIST: '/antd/exams',
      GET: (id: string) => `/antd/exams/${id}`,
    },
    STUDY_STATISTICS: {
      LIST: '/antd/study/statistics',
      GET: (id: string) => `/antd/study/statistics/${id}`,
    },
    COMMUNITY_GROUPS: {
      LIST: '/antd/community/groups',
      GET: (id: string) => `/antd/community/groups/${id}`,
    },
    LIVE_AUCTIONS: {
      LIST: '/antd/auction/live',
      GET: (id: string) => `/antd/auction/live/${id}`,
    },
    AUCTION_CREATORS: {
      LIST: '/antd/auction/creators',
      GET: (id: string) => `/antd/auction/creators/${id}`,
    },
    BIDDING_TOP_SELLERS: {
      LIST: '/antd/bidding/top-sellers',
      GET: (id: string) => `/antd/bidding/top-sellers/${id}`,
    },
    BIDDING_TRANSACTIONS: {
      LIST: '/antd/bidding/transactions',
      GET: (id: string) => `/antd/bidding/transactions/${id}`,
    },
    TRUCKS: {
      LIST: '/antd/logistics/trucks',
      GET: (id: string) => `/antd/logistics/trucks/${id}`,
      CREATE: '/antd/logistics/trucks',
      UPDATE: (id: string) => `/antd/logistics/trucks/${id}`,
      DELETE: (id: string) => `/antd/logistics/trucks/${id}`,
    },
    TRUCK_DELIVERIES: {
      LIST: '/antd/logistics/truck-deliveries',
      GET: (id: string) => `/antd/logistics/truck-deliveries/${id}`,
      CREATE: '/antd/logistics/truck-deliveries',
      UPDATE: (id: string) => `/antd/logistics/truck-deliveries/${id}`,
      DELETE: (id: string) => `/antd/logistics/truck-deliveries/${id}`,
    },
    TRUCK_DELIVERY_REQUESTS: {
      LIST: '/antd/logistics/truck-delivery-requests',
      GET: (id: string) => `/antd/logistics/truck-delivery-requests/${id}`,
      CREATE: '/antd/logistics/truck-delivery-requests',
      UPDATE: (id: string) => `/antd/logistics/truck-delivery-requests/${id}`,
      DELETE: (id: string) => `/antd/logistics/truck-delivery-requests/${id}`,
    },
    DELIVERY_ANALYTICS: {
      LIST: '/antd/delivery/analytics',
      GET: (id: string) => `/antd/delivery/analytics/${id}`,
      CREATE: '/antd/delivery/analytics',
      UPDATE: (id: string) => `/antd/delivery/analytics/${id}`,
      DELETE: (id: string) => `/antd/delivery/analytics/${id}`,
    },
  },
} as const;
