import { UserProfileDto } from './auth.types';

export interface UserListItem {
  id: string;
  email: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  status?: number | string;
  roles?: string[];
  createdAt?: string;
  lastLoginAt?: string;
}

export interface UserListQuery {
  take?: number;
  skip?: number;
  email?: string;
  search?: string;
  status?: number;
}

export interface UserListResponse {
  data: UserListItem[];
  total: number;
}

export interface AccountInfoDbSnapshot {
  availableBalance: string;
  lockedBalance: string;
  totalBalance: string;
  calculatedMarginFromPositions: string;
  positionsCount: number;
}

export interface AccountInfoRedisSnapshot {
  balance: string;
  equity: string;
  margin: string | null;
  marginRatio?: string;
  updatedAt?: string;
}

export interface AccountInfoSymbolStat {
  symbol: string;
  redis: {
    totalVolume: string;
    avgPrice: string;
  } | null;
  db: {
    longQuantity: string;
    shortQuantity: string;
    netQuantity: string;
    totalMargin: string;
    positionsCount: number;
  } | null;
}

export interface AccountInfoResponse {
  accountId: string;
  redis: AccountInfoRedisSnapshot;
  db: AccountInfoDbSnapshot;
  symbolStats: AccountInfoSymbolStat[];
}

export interface UserApiSnapshot {
  profile: UserProfileDto | null;
  users: UserListResponse;
}
