/**
 * API Configuration
 * Manages API endpoints for both mock and production environments
 */

export const API_CONFIG = {
  // Base URLs for different environments
  PROD_BASE_URL: import.meta.env.VITE_API_BASE_URL || '/api',

  // API version and dashboard prefix
  API_VERSION: '/api/v1',
  DASHBOARD_PREFIX: '/antd',
};

/**
 * Get the full API base path (includes version and dashboard prefix)
 */
export const getApiBasePath = (): string => {
  return `${API_CONFIG.PROD_BASE_URL}${API_CONFIG.API_VERSION}${API_CONFIG.DASHBOARD_PREFIX}`;
};

/**
 * API Endpoints mapping
 * Maps resource names to their respective endpoints
 */
export const API_ENDPOINTS = {
  // Dashboard - Default
  tasks: '/tasks',
  projects: '/projects',
  notifications: '/notifications',
  countryOrders: '/orders/by-country',
  recentOrders: '/orders/recent',

  // Dashboard - E-commerce
  campaigns: '/campaigns',
  campaignsAds: '/campaigns/ads',
  topSeller: '/sellers/top',
  topCategories: '/categories/top',

  // Dashboard - Community
  communityGroups: '/community/groups',

  // Dashboard - NFT
  biddingTransactions: '/bidding/transactions',
  biddingTopSellers: '/bidding/top-sellers',
  auctionCreators: '/auction/creators',
  liveAuction: '/auction/live',

  // Dashboard - Logistics
  deliveryAnalytics: '/delivery/analytics',
  truckDeliveryRequest: '/delivery/truck-requests',

  // User Account
  sessionActivity: '/user/session-activity',
  timelineActivity: '/user/timeline-activity',

  // Other
  clients: '/clients',
  socialComments: '/social/comments',
  scheduledPosts: '/social/scheduled-posts',
};

/**
 * Get the appropriate endpoint
 */
export const getEndpoint = (resource: keyof typeof API_ENDPOINTS): string => {
  const endpoint = API_ENDPOINTS[resource];

  if (!endpoint) {
    console.warn(`No endpoint configuration found for resource: ${resource}`);
    return '';
  }

  // Return full API path with version and dashboard prefix
  return `${getApiBasePath()}${endpoint}`;
};

/**
 * Build a full URL for fetching data
 */
export const buildApiUrl = (url: string): string => {
  // If URL is already absolute, return as is
  if (url.startsWith('http://') || url.startsWith('https://')) {
    console.log(`[API Config] Using absolute URL: ${url}`);
    return url;
  }

  // Return the full API path with version and dashboard prefix
  const finalUrl = `${getApiBasePath()}${url}`;
  console.log(`[API Config] Built API URL: ${url} → ${finalUrl}`);
  return finalUrl;
};
