import axios from 'axios'
import type { AxiosRequestConfig, AxiosResponse } from 'axios'

const baseURL = import.meta.env.VITE_API_BASE_URL

if (!baseURL) {
  throw new Error('VITE_API_BASE_URL must be set in the environment')
}

export const apiClient = axios.create({ baseURL })

export function createApi(basePath: string) {
  return {
    request<TResponse = unknown>(
      config: AxiosRequestConfig,
    ): Promise<AxiosResponse<TResponse>> {
      const endpoint = config.url?.replace(/^\/+/, '')

      return apiClient.request<TResponse>({
        ...config,
        url: endpoint ? `${basePath}/${endpoint}` : basePath,
      })
    },
  }
}
