import axios, { type AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';

const baseURL: string = import.meta.env.VITE_API_URL;

const instance = axios.create({
  baseURL,
  withCredentials: true,
  withXSRFToken: true,
});

// Registered first so platform error interceptors never cause double unpacking on retry
instance.interceptors.response.use(response =>
  response.config.responseType === 'blob' ? response : response.data,
);

export function addRequestInterceptor(
  onFulfilled: (config: InternalAxiosRequestConfig) => InternalAxiosRequestConfig,
): void {
  instance.interceptors.request.use(onFulfilled);
}

export function addResponseErrorInterceptor(
  onRejected: (err: AxiosError) => Promise<unknown>,
): void {
  instance.interceptors.response.use(response => response, onRejected);
}

export function retryRequest(config: InternalAxiosRequestConfig): Promise<unknown> {
  return instance(config);
}

export default {
  get: <T>(url: string, params?: Record<string, unknown>): Promise<T> =>
    instance.get(url, { params }) as Promise<T>,
  getBlob: (url: string, params?: Record<string, unknown>): Promise<AxiosResponse<Blob>> =>
    instance.get(url, { params, responseType: 'blob' }) as Promise<AxiosResponse<Blob>>,
  post: <T, D = unknown>(url: string, data?: D): Promise<T> =>
    instance.post(url, data) as Promise<T>,
  put: <T, D = unknown>(url: string, data?: D): Promise<T> => instance.put(url, data) as Promise<T>,
  delete: <T, D = unknown>(url: string, data?: D): Promise<T> =>
    instance.delete(url, { data }) as Promise<T>,
};
