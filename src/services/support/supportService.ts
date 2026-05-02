import { apiRequest } from '../api/apiClient';
import { API_ENDPOINTS } from '../api/endpoints';
import {
  SendSupportTicketMessagePayload,
  SupportListQuery,
  SupportTicket,
  SupportTicketDetail,
  SupportTicketMessagesQuery,
  SupportTicketMessagesResponse,
  SupportTicketsResponse,
  UpdateSupportTicketPayload,
} from '../../types/api/support.types';

const SUPPORT_STATUS_QUERY_MAP = {
  0: 'OPEN',
  1: 'IN_PROGRESS',
  2: 'RESOLVED',
  3: 'CLOSED',
} as const;

const SUPPORT_PRIORITY_QUERY_MAP = {
  0: 'low',
  1: 'medium',
  2: 'high',
  3: 'urgent',
} as const;

const mapSupportStatus = (status: number | string): string => {
  if (typeof status === 'number') {
    return (
      SUPPORT_STATUS_QUERY_MAP[
        status as keyof typeof SUPPORT_STATUS_QUERY_MAP
      ] ?? String(status)
    );
  }

  return status;
};

const mapSupportPriority = (priority: number | string): string => {
  if (typeof priority === 'number') {
    return (
      SUPPORT_PRIORITY_QUERY_MAP[
        priority as keyof typeof SUPPORT_PRIORITY_QUERY_MAP
      ] ?? String(priority)
    );
  }

  return priority;
};

const buildListParams = (query: SupportListQuery = {}): URLSearchParams => {
  const params = new URLSearchParams();

  if (typeof query.take === 'number') params.set('take', String(query.take));
  if (query.cursor) params.set('cursor', query.cursor);
  if (query.userId) params.set('userId', query.userId);
  if (query.sortBy) params.set('sortBy', query.sortBy);
  if (query.sortDir) params.set('sortDir', query.sortDir);
  if (query.fromDate) params.set('fromDate', query.fromDate);
  if (query.toDate) params.set('toDate', query.toDate);

  if (Array.isArray(query.status)) {
    query.status.forEach((value) => {
      params.append('status', mapSupportStatus(value));
    });
  }

  if (Array.isArray(query.priority)) {
    query.priority.forEach((value) => {
      params.append('priority', mapSupportPriority(value));
    });
  }

  return params;
};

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

const buildMessagesParams = (
  query: SupportTicketMessagesQuery = {}
): URLSearchParams => {
  const params = new URLSearchParams();

  if (typeof query.take === 'number') params.set('take', String(query.take));
  if (query.cursor) params.set('cursor', query.cursor);

  return params;
};

type PresignedUploadItem = {
  key: string;
  uploadURL: string;
};

type UploadImageResponse = {
  success?: boolean;
  result?: {
    variants?: string[];
  };
};

const getPresignedUploadUrls = async (
  files: number
): Promise<PresignedUploadItem[]> => {
  const raw = await apiRequest.get<unknown>(
    `${API_ENDPOINTS.IMAGES.PRESIGNED}?files=${files}`
  );

  const payload = raw as
    | PresignedUploadItem[]
    | { data?: PresignedUploadItem[] }
    | undefined;

  if (Array.isArray(payload)) {
    return payload;
  }

  if (payload && typeof payload === 'object' && Array.isArray(payload.data)) {
    return payload.data;
  }

  return [];
};

export const supportService = {
  list: async (
    query: SupportListQuery = {}
  ): Promise<SupportTicketsResponse> => {
    const params = buildListParams(query).toString();
    const url = params
      ? `${API_ENDPOINTS.SUPPORT.LIST}?${params}`
      : API_ENDPOINTS.SUPPORT.LIST;

    const raw = await apiRequest.get<unknown>(url);
    const payload = raw as
      | SupportTicketsResponse
      | { data?: SupportTicketsResponse | SupportTicket[] }
      | undefined;

    const normalized =
      payload &&
      typeof payload === 'object' &&
      'data' in payload &&
      payload.data &&
      typeof payload.data === 'object' &&
      !Array.isArray(payload.data) &&
      'data' in payload.data
        ? (payload.data as SupportTicketsResponse)
        : (payload as SupportTicketsResponse);

    return {
      data: Array.isArray(normalized?.data) ? normalized.data : [],
      total: typeof normalized?.total === 'number' ? normalized.total : 0,
      nextCursor:
        typeof normalized?.nextCursor === 'string'
          ? normalized.nextCursor
          : null,
    };
  },

  getById: async (id: string): Promise<SupportTicket> => {
    const raw = await apiRequest.get<unknown>(API_ENDPOINTS.SUPPORT.GET(id));
    return unwrapData<SupportTicket>(raw);
  },

  getDetail: async (id: string): Promise<SupportTicketDetail> => {
    const raw = await apiRequest.get<unknown>(
      API_ENDPOINTS.SUPPORT.TICKET_DETAIL(id)
    );
    return unwrapData<SupportTicketDetail>(raw);
  },

  getMessages: async (
    id: string,
    query: SupportTicketMessagesQuery = {}
  ): Promise<SupportTicketMessagesResponse> => {
    const params = buildMessagesParams(query).toString();
    const url = params
      ? `${API_ENDPOINTS.SUPPORT.TICKET_MESSAGES(id)}?${params}`
      : API_ENDPOINTS.SUPPORT.TICKET_MESSAGES(id);

    const raw = await apiRequest.get<unknown>(url);
    const payload = raw as
      | SupportTicketMessagesResponse
      | { data?: SupportTicketMessagesResponse }
      | undefined;

    const normalized =
      payload &&
      typeof payload === 'object' &&
      'data' in payload &&
      payload.data &&
      typeof payload.data === 'object' &&
      !Array.isArray(payload.data) &&
      ('data' in payload.data ||
        'total' in payload.data ||
        'nextCursor' in payload.data)
        ? (payload.data as SupportTicketMessagesResponse)
        : (payload as SupportTicketMessagesResponse);

    return {
      data: Array.isArray(normalized?.data) ? normalized.data : [],
      total: typeof normalized?.total === 'number' ? normalized.total : 0,
      nextCursor: normalized?.nextCursor ?? null,
    };
  },

  sendMessage: async (
    id: string,
    payload: SendSupportTicketMessagePayload
  ): Promise<{ success: boolean }> => {
    return apiRequest.post<{ success: boolean }>(
      API_ENDPOINTS.SUPPORT.TICKET_MESSAGES(id),
      payload
    );
  },

  update: async (
    id: string,
    payload: UpdateSupportTicketPayload
  ): Promise<{ success: boolean }> => {
    const normalizedPayload = {
      ...payload,
      ...(typeof payload.status !== 'undefined'
        ? { status: mapSupportStatus(payload.status) }
        : {}),
      ...(typeof payload.priority !== 'undefined'
        ? { priority: mapSupportPriority(payload.priority) }
        : {}),
    };

    return apiRequest.patch<{ success: boolean }>(
      API_ENDPOINTS.SUPPORT.UPDATE(id),
      normalizedPayload
    );
  },

  join: async (id: string): Promise<{ success: boolean }> => {
    return apiRequest.post<{ success: boolean }>(
      API_ENDPOINTS.SUPPORT.JOIN(id)
    );
  },

  uploadImage: async (file: File): Promise<string> => {
    const uploadTargets = await getPresignedUploadUrls(1);
    const target = uploadTargets[0];

    if (!target?.uploadURL) {
      throw new Error('Cannot get upload URL for image.');
    }

    const formData = new FormData();
    formData.append('file', file);

    const uploadResponse = await fetch(target.uploadURL, {
      method: 'POST',
      body: formData,
    });

    if (!uploadResponse.ok) {
      throw new Error('Image upload failed.');
    }

    const uploadPayload = (await uploadResponse.json()) as UploadImageResponse;
    const variantUrl =
      Array.isArray(uploadPayload?.result?.variants) &&
      uploadPayload.result.variants.length > 0
        ? uploadPayload.result.variants[0]
        : undefined;

    if (uploadPayload?.success !== true || !variantUrl) {
      throw new Error('Image upload response is invalid.');
    }

    return variantUrl;
  },
};
