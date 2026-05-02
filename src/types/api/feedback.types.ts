export type FeedbackStatus = 0 | 1 | 2;
export type FeedbackType = 1 | 2 | 3 | 4 | 5 | 6;

export interface FeedbackUser {
  id: string;
  email?: string;
  username?: string;
}

export interface FeedbackItem {
  id: string;
  createdAt: string;
  updatedAt: string;
  type: number | string;
  status: number | string;
  feedback: string;
  images: string[];
  userId: string;
  user: FeedbackUser;
}

export interface FeedbackListResponse {
  data: FeedbackItem[];
  total: number;
}

export interface FeedbackListQuery {
  take?: number;
  skip?: number;
  status?: FeedbackStatus[];
  type?: FeedbackType[];
  userId?: string;
  email?: string;
}

export interface UpdateFeedbackStatusPayload {
  status: FeedbackStatus;
}
