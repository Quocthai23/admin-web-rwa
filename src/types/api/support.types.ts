export type SupportTicketStatus = 0 | 1 | 2 | 3;
export type SupportTicketPriority = 0 | 1 | 2 | 3;

export type SupportTicketSubject =
  | 'Account Issue'
  | 'Deposit'
  | 'Withdrawal'
  | 'Trading Issue'
  | 'Technical Issue'
  | 'Verification'
  | 'Billing'
  | 'Other';

export interface SupportTicket {
  id: string;
  title: string;
  subject: string;
  status: number | string;
  priority: number | string;
  createdByUserId: string;
  createdAt: string;
  resolvedAt: string | null;
}

export interface SupportTicketUser {
  id: string;
  email?: string;
  username?: string;
  avatar?: string;
}

export interface SupportTicketParticipant {
  id: string;
  ticketId: string;
  userId: string;
  participantType: number;
  joinedAt: string;
  isActive: boolean;
  user?: SupportTicketUser;
}

export interface SupportTicketDetail extends SupportTicket {
  participants: SupportTicketParticipant[];
  createdByUser?: SupportTicketUser;
}

export interface SupportTicketMessage {
  id: string;
  content: string;
  messageType: 0 | 1 | number;
  ticketId: string;
  senderId: string;
  createdAt: string;
}

export interface SupportTicketMessagesResponse {
  data: SupportTicketMessage[];
  total: number;
  nextCursor: string | null;
}

export interface SupportTicketMessagesQuery {
  take?: number;
  cursor?: string;
}

export interface SendSupportTicketMessagePayload {
  content: string;
  messageType: 0 | 1;
}

export interface SupportTicketsResponse {
  data: SupportTicket[];
  total: number;
  nextCursor?: string | null;
}

export interface SupportListQuery {
  take?: number;
  cursor?: string;
  status?: SupportTicketStatus[];
  priority?: SupportTicketPriority[];
  userId?: string;
  sortBy?: 'createdAt';
  sortDir?: 'asc' | 'desc';
  fromDate?: string;
  toDate?: string;
}

export interface UpdateSupportTicketPayload {
  status?: SupportTicketStatus;
  priority?: SupportTicketPriority;
  subject?: SupportTicketSubject;
}
