import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient, queryKeys } from '@/lib/api'
import { CreateWebsiteRequest } from '@/types'

export function useWebsites() {
  return useQuery({
    queryKey: queryKeys.websites,
    queryFn: () => apiClient.getWebsites(),
    staleTime: 30 * 1000, // 30 seconds
  })
}

export function useWebsite(id: string) {
  return useQuery({
    queryKey: queryKeys.website(id),
    queryFn: () => apiClient.getWebsite(id),
    enabled: !!id,
  })
}

export function useCreateWebsite() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateWebsiteRequest) => apiClient.createWebsite(data),
    onSuccess: (newWebsite) => {
      // Update the websites list cache
      queryClient.setQueryData(queryKeys.websites, (old: any) => {
        if (!old) return [newWebsite]
        return [newWebsite, ...old]
      })
      
      // Set the individual website cache
      queryClient.setQueryData(queryKeys.website(newWebsite.id), newWebsite)
    },
    onError: (error) => {
      console.error('Failed to create website:', error)
    },
  })
}

export function useDeleteWebsite() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => apiClient.deleteWebsite(id),
    onSuccess: (_, deletedId) => {
      // Remove from websites list cache
      queryClient.setQueryData(queryKeys.websites, (old: any) => {
        if (!old) return []
        return old.filter((website: any) => website.id !== deletedId)
      })
      
      // Remove individual website cache
      queryClient.removeQueries({ queryKey: queryKeys.website(deletedId) })
    },
    onError: (error) => {
      console.error('Failed to delete website:', error)
    },
  })
}