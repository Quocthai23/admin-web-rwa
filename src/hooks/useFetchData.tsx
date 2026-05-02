import { useCallback, useEffect, useState } from 'react';
import apiClient from '../services/api/apiClient';
import { tokenStorage } from '../services/auth/tokenStorage';

type UseFetchDataOptions = {
  enabled?: boolean;
  requireAuth?: boolean;
};

const useFetchData = <T = unknown,>(
  url: string,
  options: UseFetchDataOptions = {}
) => {
  const { enabled = true, requireAuth = false } = options;
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [loading, setLoading] = useState(enabled);

  const fetchData = useCallback(async () => {
    if (!enabled) {
      setData(null);
      setError(null);
      setLoading(false);
      return;
    }

    setError(null);
    setLoading(true);

    if (requireAuth && !tokenStorage.getAccessToken()) {
      setData(null);
      setError(new Error('Missing access token. Please sign in again.'));
      setLoading(false);
      return;
    }

    try {
      console.log('[useFetchData] Fetching URL:', url);

      // Use apiClient instead of fetch - this will go through our interceptor
      const response = await apiClient.get(url);
      const json = response.data;

      console.log('[useFetchData] Response received:', json);

      // Check if the response has a nested 'data' property (API format)
      // Otherwise, use the response as-is (direct array format from mocks)
      if (
        json &&
        typeof json === 'object' &&
        'data' in json &&
        !Array.isArray(json)
      ) {
        setData((json as { data: T }).data);
      } else {
        setData(json as T);
      }
      setError(null);
    } catch (err) {
      console.error('[useFetchData] Error:', err);
      setData(null);
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [enabled, requireAuth, url]);

  useEffect(() => {
    if (!enabled) {
      setData(null);
      setError(null);
      setLoading(false);
      return;
    }

    fetchData();
  }, [enabled, fetchData]);

  return { data, error, loading, refetch: fetchData };
};

export default useFetchData;
