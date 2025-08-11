export interface Website {
  id: string
  idea: string
  title?: string
  description?: string
  status: 'GENERATING' | 'COMPLETE' | 'ERROR'
  sections: Section[]
  chats?: Chat[]
  createdAt: string
  updatedAt: string
}

export interface Section {
  id: string
  title: string
  content: string
  type: SectionType
  order: number
  websiteId: string
  version: number
  metadata?: any
  createdAt: string
  updatedAt: string
}

export interface Chat {
  id: string
  websiteId: string
  role: string
  content: string
  metadata?: any
  createdAt: string
}

export type SectionType = 
  | 'HERO'
  | 'ABOUT'
  | 'CONTACT'
  | 'FEATURES'
  | 'TESTIMONIALS'
  | 'GALLERY'
  | 'PRICING'
  | 'CTA'

export interface CreateWebsiteRequest {
  idea: string
}

export interface ApiError {
  message: string
  statusCode: number
  error?: string
}