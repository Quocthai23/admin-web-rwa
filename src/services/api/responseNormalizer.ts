/**
 * API Response Normalization Utilities
 * Handles different API response formats and normalizes them to a consistent structure
 */

/**
 * Normalizes list-type API responses
 * Handles both wrapped and unwrapped response formats
 */
export const normalizeListResponse = <T>(
  raw: unknown,
  defaultData: T[] = [],
  defaultTotal: number = 0
): { data: T[]; total: number } => {
  try {
    // Check if it's a direct list response
    if (Array.isArray(raw)) {
      return { data: raw as T[], total: raw.length };
    }

    // Check if it's an object
    if (!raw || typeof raw !== 'object') {
      return { data: defaultData, total: defaultTotal };
    }

    const response = raw as Record<string, unknown>;

    // Try to extract data from nested structure
    let data = response.data;

    // Handle double-wrapped response (data.data)
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      const nestedData = (data as Record<string, unknown>).data;
      if (nestedData) {
        data = nestedData;
      }
    }

    // Validate and return the normalized response
    const normalizedData = Array.isArray(data) ? (data as T[]) : defaultData;
    const normalizedTotal = typeof response.total === 'number' 
      ? response.total 
      : normalizedData.length || defaultTotal;

    return { data: normalizedData, total: normalizedTotal };
  } catch (error) {
    console.error('[Normalization Error]', error);
    return { data: defaultData, total: defaultTotal };
  }
};

/**
 * Normalizes single object API responses
 */
export const normalizeSingleResponse = <T>(
  raw: unknown,
  defaultValue: T
): T => {
  try {
    if (!raw || typeof raw !== 'object') {
      return defaultValue;
    }

    const response = raw as Record<string, unknown>;

    // If it's already the correct type, return it
    if (isValidResponse(response, defaultValue)) {
      return response as T;
    }

    // Check if it's wrapped in a data property
    const data = response.data;
    if (data && typeof data === 'object' && isValidResponse(data, defaultValue)) {
      return data as T;
    }

    return defaultValue;
  } catch (error) {
    console.error('[Normalization Error]', error);
    return defaultValue;
  }
};

/**
 * Simple validation to check if an object has expected structure
 */
const isValidResponse = (obj: unknown, expectedShape: unknown): boolean => {
  if (typeof expectedShape !== 'object') {
    return typeof obj === typeof expectedShape;
  }

  if (!obj || typeof obj !== 'object') {
    return false;
  }

  // For basic validation, check if it's an object
  return true;
};

/**
 * Normalizes metrics response with specific fields
 */
export const normalizeMetricsResponse = (raw: unknown): {
  metric: string;
  timeframe: string;
  startDate: string;
  endDate: string;
  data: Array<Record<string, unknown>>;
} => {
  try {
    if (!raw || typeof raw !== 'object') {
      return {
        metric: '',
        timeframe: '',
        startDate: '',
        endDate: '',
        data: [],
      };
    }

    const response = raw as Record<string, unknown>;

    // Check if data is wrapped
    let resolvedResponse = response;
    if (response.data && typeof response.data === 'object') {
      const nestedData = response.data as Record<string, unknown>;
      if ('metric' in nestedData) {
        resolvedResponse = nestedData;
      }
    }

    return {
      metric: String(resolvedResponse.metric || ''),
      timeframe: String(resolvedResponse.timeframe || ''),
      startDate: String(resolvedResponse.startDate || ''),
      endDate: String(resolvedResponse.endDate || ''),
      data: Array.isArray(resolvedResponse.data) ? resolvedResponse.data : [],
    };
  } catch (error) {
    console.error('[Metrics Normalization Error]', error);
    return {
      metric: '',
      timeframe: '',
      startDate: '',
      endDate: '',
      data: [],
    };
  }
};
