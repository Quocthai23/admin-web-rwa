export interface AppTradePayload {
  enable: boolean;
}

export interface LiquidatePositionPayload {
  positionId: string;
}

export interface SendWsMessagePayload {
  eventType:
    | 'ws:order:created'
    | 'ws:order:updated'
    | 'ws:order:canceled'
    | 'ws:order:rejected'
    | 'ws:position:created'
    | 'ws:position:closed'
    | 'ws:position:updated'
    | 'ws:balance:updated';
  data: Record<string, unknown>;
  broadcast?: boolean;
  userId?: string;
}

export interface SuccessResponse {
  success: boolean;
}
