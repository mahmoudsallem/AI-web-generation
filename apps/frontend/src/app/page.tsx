"use client"

import { useState, useEffect } from 'react'
import { Sparkles, Plus, Eye, MessageSquare, Download } from 'lucide-react'
import { WebsiteForm } from '@/components/website-form'
import { WebsitePreview } from '@/components/website-preview'
import { WebsiteGallery } from '@/components/website-gallery'
import { WebsiteChat } from '@/components/website-chat'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
// Removed AI dependencies - using local dummy data
import { Website, Section, Chat } from '@/types'

type ViewMode = 'gallery' | 'create' | 'website' | 'chat';

export default function Home() {
  const [currentView, setCurrentView] = useState<ViewMode>('gallery')
  const [selectedWebsite, setSelectedWebsite] = useState<Website | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isMounted, setIsMounted] = useState(false)
  
  // Prevent hydration mismatches
  useEffect(() => {
    setIsMounted(true)
  }, [])

  // Handle form submission - direct backend call
  const handleCreateWebsite = async (data: { idea: string; style?: string }) => {
    setIsGenerating(true)
    try {
      // Save directly to backend (backend will generate sections)
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/websites`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idea: data.idea
        })
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Failed to save website' }))
        throw new Error(errorData.message || 'Failed to save website')
      }
      
      const website = await response.json()
      setSelectedWebsite(website)
      setCurrentView('website')
      
    } catch (error) {
      console.error('Failed to create website:', error)
      alert(`Failed to generate website: ${error instanceof Error ? error.message : 'Please try again.'}`)
    } finally {
      setIsGenerating(false)
    }
  }

  // Handle website selection from gallery
  const handleSelectWebsite = (website: Website) => {
    setSelectedWebsite(website)
    setCurrentView('website')
  }

  // Handle section updates from chat
  const handleSectionUpdate = (sections: Section[]) => {
    if (selectedWebsite) {
      setSelectedWebsite({
        ...selectedWebsite,
        sections
      })
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Sparkles className="w-8 h-8 text-blue-500" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  AI Website Generator
                </h1>
                <p className="text-sm text-gray-600">
                  Next.js • NestJS • Local Generation
                </p>
              </div>
            </div>
            
            {/* Navigation */}
            <div className="flex items-center gap-2">
              <Button
                variant={currentView === 'gallery' ? 'default' : 'ghost'}
                onClick={() => setCurrentView('gallery')}
                className="flex items-center gap-2"
              >
                <Eye className="w-4 h-4" />
                Gallery
              </Button>
              <Button
                variant={currentView === 'create' ? 'default' : 'ghost'}
                onClick={() => setCurrentView('create')}
                className="flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Create New
              </Button>
              {selectedWebsite && (
                <Button
                  variant={currentView === 'chat' ? 'default' : 'ghost'}
                  onClick={() => setCurrentView('chat')}
                  className="flex items-center gap-2"
                >
                  <MessageSquare className="w-4 h-4" />
                  Chat
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Gallery View */}
        {currentView === 'gallery' && (
          <WebsiteGallery
            onSelectWebsite={handleSelectWebsite}
            onCreateNew={() => setCurrentView('create')}
          />
        )}

        {/* Create New Website View */}
        {currentView === 'create' && (
          <div className="max-w-4xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-8 items-start">
              <WebsiteForm
                onSubmit={handleCreateWebsite}
                isLoading={isGenerating}
              />
              
              <div className="lg:sticky lg:top-24">
                <WebsitePreview
                  website={selectedWebsite}
                  isLoading={isGenerating}
                />
              </div>
            </div>
          </div>
        )}

        {/* Website Detail View */}
        {currentView === 'website' && selectedWebsite && (
          <div className="space-y-8">
            {/* Website Header */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    {selectedWebsite.title || selectedWebsite.idea}
                  </h2>
                  <p className="text-gray-600 mt-1">
                    Created {new Date(selectedWebsite.createdAt).toLocaleDateString()}
                  </p>
                </div>
                
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setCurrentView('chat')}
                    className="flex items-center gap-2"
                  >
                    <MessageSquare className="w-4 h-4" />
                    Refine with AI
                  </Button>
                  <Button
                    variant="outline"
                    onClick={async () => {
                      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/websites/${selectedWebsite.id}/export`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ format: 'html' })
                      })
                      const data = await response.json()
                      const blob = new Blob([data.content], { type: data.mimeType })
                      const url = URL.createObjectURL(blob)
                      const a = document.createElement('a')
                      a.href = url
                      a.download = data.filename
                      a.click()
                    }}
                    className="flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Export
                  </Button>
                </div>
              </div>
            </div>

            {/* Website Preview */}
            <WebsitePreview website={selectedWebsite} />
          </div>
        )}

        {/* Chat View */}
        {currentView === 'chat' && selectedWebsite && (
          <div className="max-w-6xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-8">
              <WebsiteChat
                websiteId={selectedWebsite.id}
                website={selectedWebsite}
                onSectionUpdate={handleSectionUpdate}
              />
              
              <div className="lg:sticky lg:top-24">
                <WebsitePreview website={selectedWebsite} />
              </div>
            </div>
          </div>
        )}

        {/* AI Features Section (shown on gallery and create views) */}
        {(currentView === 'gallery' || currentView === 'create') && (
          <div className="mt-16 pt-16 border-t border-gray-200">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Local Website Generation
              </h2>
              <p className="text-gray-600 text-lg max-w-3xl mx-auto">
                Experience intelligent website creation with our local content generation system. 
                Generate, refine, and perfect your website with contextually appropriate content.
              </p>
            </div>

            <div className="grid md:grid-cols-4 gap-8">
              <Card className="text-center p-6">
                <CardContent className="space-y-4">
                  <div className="w-16 h-16 mx-auto bg-blue-100 rounded-full flex items-center justify-center">
                    <Sparkles className="w-8 h-8 text-blue-500" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Smart Generation</h3>
                  <p className="text-gray-600 text-sm">
                    Intelligent content creation tailored to your business type
                  </p>
                </CardContent>
              </Card>

              <Card className="text-center p-6">
                <CardContent className="space-y-4">
                  <div className="w-16 h-16 mx-auto bg-green-100 rounded-full flex items-center justify-center">
                    <MessageSquare className="w-8 h-8 text-green-500" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Chat Refinement</h3>
                  <p className="text-gray-600 text-sm">
                    Refine your website through natural conversation
                  </p>
                </CardContent>
              </Card>

              <Card className="text-center p-6">
                <CardContent className="space-y-4">
                  <div className="w-16 h-16 mx-auto bg-purple-100 rounded-full flex items-center justify-center">
                    <Eye className="w-8 h-8 text-purple-500" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Live Preview</h3>
                  <p className="text-gray-600 text-sm">
                    See changes in real-time as you refine your content
                  </p>
                </CardContent>
              </Card>

              <Card className="text-center p-6">
                <CardContent className="space-y-4">
                  <div className="w-16 h-16 mx-auto bg-orange-100 rounded-full flex items-center justify-center">
                    <Download className="w-8 h-8 text-orange-500" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Export Ready</h3>
                  <p className="text-gray-600 text-sm">
                    Export as HTML, Markdown, or JSON for any platform
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-white/80 backdrop-blur-sm border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="text-gray-600 text-sm">
              Built with Next.js, NestJS, SQLite • Local Generation
            </div>
            <div className="flex items-center gap-1 text-sm text-gray-500">
              <Sparkles className="w-4 h-4" />
              Full-Stack Website Generator
            </div>
          </div>
        </div>
      </footer>
    </main>
  )
}