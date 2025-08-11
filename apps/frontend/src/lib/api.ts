import { Website, CreateWebsiteRequest, ApiError } from "@/types"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

class ApiClient {
  private baseURL: string

  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    }

    try {
      const response = await fetch(url, config)
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({
          message: 'An unexpected error occurred',
          statusCode: response.status,
        }))
        
        throw new Error(errorData.message || `HTTP ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      if (error instanceof Error) {
        throw error
      }
      throw new Error('Network error occurred')
    }
  }

  async createWebsite(data: CreateWebsiteRequest): Promise<Website> {
    return this.request<Website>('/websites', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async getWebsites(): Promise<Website[]> {
    return this.request<Website[]>('/websites')
  }

  async getWebsite(id: string): Promise<Website> {
    return this.request<Website>(`/websites/${id}`)
  }

  async deleteWebsite(id: string): Promise<void> {
    return this.request<void>(`/websites/${id}`, {
      method: 'DELETE',
    })
  }
}

export const apiClient = new ApiClient()

// React Query keys
export const queryKeys = {
  websites: ['websites'] as const,
  website: (id: string) => ['websites', id] as const,
}