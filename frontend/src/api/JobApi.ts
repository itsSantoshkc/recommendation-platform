import axios, { type AxiosError, type AxiosInstance } from 'axios'
import {
  getAccessToken,
  refreshAccessToken,
} from '#/lib/auth-token'

const baseURL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000'

export const api: AxiosInstance = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

let isRefreshing = false
let failedQueue: Array<{
  resolve: (token: string | null) => void
  reject: (error: unknown) => void
}> = []

const processQueue = (error: unknown, token: string | null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error)
    else prom.resolve(token)
  })
  failedQueue = []
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as {
      headers: Record<string, string>
      _retry?: boolean
      url?: string
      method?: string
      baseURL?: string
    } & typeof error.config

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      originalRequest.url !== '/api/auth/session' &&
      originalRequest.url !== '/api/auth/token'
    ) {
      originalRequest._retry = true

      if (!isRefreshing) {
        isRefreshing = true
        try {
          const token = await refreshAccessToken(true)
          processQueue(null, token)
          if (token) {
            originalRequest.headers.Authorization = `Bearer ${token}`
          }
          return api(originalRequest)
        } catch (err) {
          processQueue(err, null)
          return Promise.reject(err)
        } finally {
          isRefreshing = false
        }
      }

      return new Promise((resolve, reject) => {
        failedQueue.push({
          resolve: (token) => {
            if (token) {
              originalRequest.headers.Authorization = `Bearer ${token}`
            }
            resolve(api(originalRequest))
          },
          reject,
        })
      })
    }

    return Promise.reject(error)
  }
)

export interface JobPayload {
  title: string
  experience: string
  jobType: string
  location: string
  numberOfVacancies: number
  educationalQualification: string
  skills: string[]
  description: string
  applicationDeadline: string
  salary: string
  company_id: string
}

export const JobApi = {
  create: async (data: JobPayload) => {
    const response = await api.post('/job/', data)
    return response.data
  },
  update: async (jobId: string, data: Partial<JobPayload>) => {
    const response = await api.patch(`/job/${jobId}`, data)
    return response.data
  },
  delete: async (jobId: string) => {
    const response = await api.delete(`/job/${jobId}`)
    return response.data
  },
  list: async () => {
    const response = await api.get<JobResponse[]>('/job/')
    return response.data
  },
  get: async (jobId: string) => {
    const response = await api.get<JobResponse>(`/job/${jobId}`)
    return response.data
  },
}

export interface JobResponse {
  id: string
  title: string
  experience: string
  jobType: string
  location: string
  numberOfVacancies: number
  educationalQualification: string
  skills: string[]
  description: string
  applicationDeadline: string
  salary: string
  company_id: string
  created_at: string
  updated_at: string
}
