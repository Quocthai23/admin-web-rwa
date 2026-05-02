import { apiRequest } from '../api/apiClient';
import { API_ENDPOINTS } from '../api/endpoints';
import { UserProfileDto } from '../../types/api/auth.types';
import {
  AccountInfoResponse,
  UserListItem,
  UserListQuery,
  UserListResponse,
} from '../../types/api/user.types';

const unwrapData = <T>(response: unknown): T => {
  if (
    response &&
    typeof response === 'object' &&
    'data' in response &&
    (response as { data?: unknown }).data !== undefined
  ) {
    return (response as { data: T }).data;
  }

  return response as T;
};

const toUserListItem = (value: unknown): UserListItem | null => {
  if (!value || typeof value !== 'object') {
    return null;
  }

  const source = value as Record<string, unknown>;
  const id =
    (typeof source.id === 'string' && source.id) ||
    (typeof source.userId === 'string' && source.userId) ||
    '';

  const email =
    (typeof source.email === 'string' && source.email) ||
    (typeof source.userEmail === 'string' && source.userEmail) ||
    '';

  if (!id && !email) {
    return null;
  }

  const roles = Array.isArray(source.roles)
    ? source.roles.filter((role): role is string => typeof role === 'string')
    : [];

  return {
    id,
    email,
    username:
      typeof source.username === 'string'
        ? source.username
        : typeof source.userName === 'string'
          ? source.userName
          : undefined,
    firstName:
      typeof source.firstName === 'string' ? source.firstName : undefined,
    lastName: typeof source.lastName === 'string' ? source.lastName : undefined,
    status:
      typeof source.status === 'number' || typeof source.status === 'string'
        ? source.status
        : undefined,
    roles,
    createdAt:
      typeof source.createdAt === 'string' ? source.createdAt : undefined,
    lastLoginAt:
      typeof source.lastLoginAt === 'string' ? source.lastLoginAt : undefined,
  };
};

const normalizeUserList = (response: unknown): UserListResponse => {
  const raw = unwrapData<unknown>(response);

  if (Array.isArray(raw)) {
    const users = raw
      .map(toUserListItem)
      .filter((item): item is UserListItem => !!item);
    return {
      data: users,
      total: users.length,
    };
  }

  const source =
    raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const rawData = Array.isArray(source.data)
    ? source.data
    : Array.isArray(source.items)
      ? source.items
      : [];

  const users = rawData
    .map(toUserListItem)
    .filter((item): item is UserListItem => !!item);

  const total =
    typeof source.total === 'number'
      ? source.total
      : typeof source.count === 'number'
        ? source.count
        : users.length;

  return {
    data: users,
    total,
  };
};

const normalizeProfile = (response: unknown): UserProfileDto => {
  const raw = unwrapData<unknown>(response);
  const source =
    raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};

  return {
    id: typeof source.id === 'string' ? source.id : '',
    email: typeof source.email === 'string' ? source.email : '',
    firstName:
      typeof source.firstName === 'string' ? source.firstName : undefined,
    lastName: typeof source.lastName === 'string' ? source.lastName : undefined,
    phoneNumber:
      typeof source.phoneNumber === 'string' ? source.phoneNumber : undefined,
    avatarUrl:
      typeof source.avatarUrl === 'string' ? source.avatarUrl : undefined,
    roles: Array.isArray(source.roles)
      ? source.roles.filter((role): role is string => typeof role === 'string')
      : [],
    createdAt:
      typeof source.createdAt === 'string'
        ? source.createdAt
        : new Date().toISOString(),
    updatedAt:
      typeof source.updatedAt === 'string' ? source.updatedAt : undefined,
  };
};

const normalizeAccountInfo = (response: unknown): AccountInfoResponse => {
  const raw = unwrapData<unknown>(response);
  const source =
    raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const redis =
    source.redis && typeof source.redis === 'object'
      ? (source.redis as Record<string, unknown>)
      : {};
  const db =
    source.db && typeof source.db === 'object'
      ? (source.db as Record<string, unknown>)
      : {};

  const symbolStats = Array.isArray(source.symbolStats)
    ? source.symbolStats
        .filter((item) => item && typeof item === 'object')
        .map((item) => {
          const stat = item as Record<string, unknown>;
          return {
            symbol: typeof stat.symbol === 'string' ? stat.symbol : '-',
            redis:
              stat.redis && typeof stat.redis === 'object'
                ? {
                    totalVolume:
                      typeof (stat.redis as Record<string, unknown>)
                        .totalVolume === 'string'
                        ? ((stat.redis as Record<string, unknown>)
                            .totalVolume as string)
                        : '0',
                    avgPrice:
                      typeof (stat.redis as Record<string, unknown>)
                        .avgPrice === 'string'
                        ? ((stat.redis as Record<string, unknown>)
                            .avgPrice as string)
                        : '0',
                  }
                : null,
            db:
              stat.db && typeof stat.db === 'object'
                ? {
                    longQuantity:
                      typeof (stat.db as Record<string, unknown>)
                        .longQuantity === 'string'
                        ? ((stat.db as Record<string, unknown>)
                            .longQuantity as string)
                        : '0',
                    shortQuantity:
                      typeof (stat.db as Record<string, unknown>)
                        .shortQuantity === 'string'
                        ? ((stat.db as Record<string, unknown>)
                            .shortQuantity as string)
                        : '0',
                    netQuantity:
                      typeof (stat.db as Record<string, unknown>)
                        .netQuantity === 'string'
                        ? ((stat.db as Record<string, unknown>)
                            .netQuantity as string)
                        : '0',
                    totalMargin:
                      typeof (stat.db as Record<string, unknown>)
                        .totalMargin === 'string'
                        ? ((stat.db as Record<string, unknown>)
                            .totalMargin as string)
                        : '0',
                    positionsCount:
                      typeof (stat.db as Record<string, unknown>)
                        .positionsCount === 'number'
                        ? ((stat.db as Record<string, unknown>)
                            .positionsCount as number)
                        : 0,
                  }
                : null,
          };
        })
    : [];

  return {
    accountId: typeof source.accountId === 'string' ? source.accountId : '',
    redis: {
      balance: typeof redis.balance === 'string' ? redis.balance : '0',
      equity: typeof redis.equity === 'string' ? redis.equity : '0',
      margin:
        typeof redis.margin === 'string' || redis.margin === null
          ? redis.margin
          : null,
      marginRatio:
        typeof redis.marginRatio === 'string' ? redis.marginRatio : undefined,
      updatedAt:
        typeof redis.updatedAt === 'string' ? redis.updatedAt : undefined,
    },
    db: {
      availableBalance:
        typeof db.availableBalance === 'string' ? db.availableBalance : '0',
      lockedBalance:
        typeof db.lockedBalance === 'string' ? db.lockedBalance : '0',
      totalBalance: typeof db.totalBalance === 'string' ? db.totalBalance : '0',
      calculatedMarginFromPositions:
        typeof db.calculatedMarginFromPositions === 'string'
          ? db.calculatedMarginFromPositions
          : '0',
      positionsCount:
        typeof db.positionsCount === 'number' ? db.positionsCount : 0,
    },
    symbolStats,
  };
};

const buildQuery = (query: UserListQuery = {}): string => {
  const params = new URLSearchParams();

  if (typeof query.take === 'number') params.set('take', String(query.take));
  if (typeof query.skip === 'number') params.set('skip', String(query.skip));
  if (typeof query.status === 'number')
    params.set('status', String(query.status));
  if (query.email) params.set('email', query.email);
  if (query.search) params.set('search', query.search);

  return params.toString();
};

export const userService = {
  listUsers: async (query: UserListQuery = {}): Promise<UserListResponse> => {
    const qs = buildQuery(query);
    const endpoint = qs
      ? `${API_ENDPOINTS.USERS.LIST}?${qs}`
      : API_ENDPOINTS.USERS.LIST;
    const raw = await apiRequest.get<unknown>(endpoint);
    return normalizeUserList(raw);
  },

  getMyProfile: async (): Promise<UserProfileDto> => {
    const raw = await apiRequest.get<unknown>(API_ENDPOINTS.PROFILE.GET);
    return normalizeProfile(raw);
  },

  getAccountInfo: async (accountId: string): Promise<AccountInfoResponse> => {
    const raw = await apiRequest.get<unknown>(
      API_ENDPOINTS.ADMIN_ACCOUNTS.INFO(accountId)
    );
    return normalizeAccountInfo(raw);
  },
};
