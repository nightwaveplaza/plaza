import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { isMobile } from '@app/utils/helpers.ts';
import { Native } from '@mobile/bridge/native.ts';

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retried?: boolean;
}

const baseURL: string = import.meta.env.VITE_API_URL;
let refreshPromise: Promise<unknown> | null = null;

// Bearer token for mobile
let bearerToken: string | null = null;
export const setApiToken = (token: string | null) => {
  if (isMobile()) {
    bearerToken = token;
    Native.setAuthToken(token);
  }
};

const instance = axios.create({
  baseURL,
  withCredentials: true,
  withXSRFToken: true,
});

// Unpack data and refresh CSRF token on 419
instance.interceptors.response.use(
  response => response.data,
  err => interceptError(err),
);

// Append bearer token for mobile
instance.interceptors.request.use(config => {
  if (isMobile() && bearerToken) {
    config.headers['Authorization'] = `Bearer ${bearerToken}`;
  }
  return config;
});

async function interceptError(err: AxiosError): Promise<unknown> {
  const config = err.config as RetryableRequestConfig | undefined;
  if (!err.response || !config) {
    return Promise.reject(err);
  }

  const status = err.response.status;

  if (status === 419 && config.url !== '/auth/csrf-cookie' && !config._retried) {
    config._retried = true;
    if (!refreshPromise) {
      refreshPromise = instance.request({ url: '/auth/csrf-cookie' }).finally(() => {
        refreshPromise = null;
      });
    }
    await refreshPromise;
    // Token refreshed, repeat request
    return instance(config);
  }

  return Promise.reject(err);
}

export default {
  get: <T>(url: string, params?: Record<string, unknown>): Promise<T> =>
    instance.get(url, { params }) as Promise<T>,
  post: <T, D = unknown>(url: string, data?: D): Promise<T> =>
    instance.post(url, data) as Promise<T>,
  put: <T, D = unknown>(url: string, data?: D): Promise<T> => instance.put(url, data) as Promise<T>,
  delete: <T, D = unknown>(url: string, data?: D): Promise<T> =>
    instance.delete(url, { data }) as Promise<T>,
};
