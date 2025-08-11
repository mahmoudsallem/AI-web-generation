"use client"

import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Website, Section, SectionType } from "@/types"
import { useState } from "react"

interface WebsitePreviewProps {
  website: Website | null
  isLoading?: boolean
}

const getSectionIcon = (type: SectionType): string => {
  switch (type) {
    case 'HERO':
      return '🎯'
    case 'ABOUT':
      return '📖'
    case 'CONTACT':
      return '📞'
    case 'FEATURES':
      return '⭐'
    case 'TESTIMONIALS':
      return '💬'
    case 'GALLERY':
      return '🖼️'
    case 'PRICING':
      return '💰'
    case 'CTA':
      return '🚀'
    default:
      return '📄'
  }
}

const getSectionBg = (type: SectionType): string => {
  switch (type) {
    case 'HERO':
      return 'from-blue-50 to-indigo-50 border-blue-200'
    case 'ABOUT':
      return 'from-green-50 to-emerald-50 border-green-200'
    case 'CONTACT':
      return 'from-purple-50 to-violet-50 border-purple-200'
    case 'FEATURES':
      return 'from-orange-50 to-amber-50 border-orange-200'
    case 'TESTIMONIALS':
      return 'from-pink-50 to-rose-50 border-pink-200'
    case 'GALLERY':
      return 'from-teal-50 to-cyan-50 border-teal-200'
    case 'PRICING':
      return 'from-yellow-50 to-amber-50 border-yellow-200'
    case 'CTA':
      return 'from-red-50 to-pink-50 border-red-200'
    default:
      return 'from-gray-50 to-slate-50 border-gray-200'
  }
}

function SectionCard({ section, index }: { section: Section; index: number }) {
  const [isExpanded, setIsExpanded] = useState(false)
  const iconBg = getSectionBg(section.type)
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.3 }}
      className="w-full"
    >
      <Card className={`relative overflow-hidden bg-gradient-to-br ${iconBg} hover:shadow-lg transition-all duration-300`}>
        <CardHeader className="pb-3">
          <div className="flex items-center space-x-3">
            <div className="text-2xl flex-shrink-0">
              {getSectionIcon(section.type)}
            </div>
            <div className="flex-1 min-w-0">
              <CardTitle className="text-lg font-semibold text-gray-900 truncate">
                {section.title}
              </CardTitle>
              <div className="flex items-center space-x-2 mt-1">
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-white/70 text-gray-700">
                  {section.type.toLowerCase()}
                </span>
                <span className="text-xs text-gray-500">
                  Section {section.order}
                </span>
              </div>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="pt-0">
          <div className={`text-sm text-gray-700 leading-relaxed ${!isExpanded ? 'line-clamp-3' : ''}`}>
            {section.content}
          </div>
          
          {section.content.length > 150 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              className="mt-2 h-auto p-0 text-xs font-medium text-gray-600 hover:text-gray-900"
            >
              {isExpanded ? 'Show less' : 'Read more'}
            </Button>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}

export function WebsitePreview({ website, isLoading }: WebsitePreviewProps) {
  if (isLoading) {
    return (
      <div className="w-full max-w-4xl mx-auto space-y-6">
        <div className="text-center">
          <div className="inline-flex items-center space-x-2 text-gray-600">
            <div className="animate-spin rounded-full h-5 w-5 border-2 border-blue-600 border-t-transparent" />
            <span className="font-medium">Generating your website sections...</span>
          </div>
        </div>
        
        {/* Loading skeleton */}
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gray-200 rounded" />
                  <div className="space-y-2 flex-1">
                    <div className="h-4 bg-gray-200 rounded w-1/3" />
                    <div className="h-3 bg-gray-200 rounded w-1/4" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="h-3 bg-gray-200 rounded" />
                  <div className="h-3 bg-gray-200 rounded w-5/6" />
                  <div className="h-3 bg-gray-200 rounded w-4/6" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (!website) {
    return (
      <div className="w-full max-w-2xl mx-auto text-center py-12">
        <div className="space-y-4">
          <div className="text-6xl">✨</div>
          <h3 className="text-xl font-semibold text-gray-900">
            Ready to create something amazing?
          </h3>
          <p className="text-gray-600 max-w-md mx-auto">
            Enter your website idea above and watch as we generate beautiful, 
            customized sections for your site in seconds.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Website Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-3 pb-6 border-b border-gray-200"
      >
        <h2 className="text-2xl font-bold text-gray-900">
          Your Website Preview
        </h2>
        <div className="space-y-1">
          <p className="text-gray-600 italic">&ldquo;{website.idea}&rdquo;</p>
          <div className="flex items-center justify-center space-x-2 text-sm">
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
              website.status === 'COMPLETE' 
                ? 'bg-green-100 text-green-800' 
                : website.status === 'GENERATING'
                ? 'bg-blue-100 text-blue-800'
                : 'bg-red-100 text-red-800'
            }`}>
              {website.status === 'COMPLETE' ? '✅ Complete' : 
               website.status === 'GENERATING' ? '⏳ Generating' : '❌ Error'}
            </span>
            <span className="text-gray-400">•</span>
            <span className="text-gray-500">
              {website.sections.length} section{website.sections.length !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Sections */}
      <div className="space-y-4">
        {website.sections
          .sort((a, b) => a.order - b.order)
          .map((section, index) => (
            <SectionCard 
              key={section.id} 
              section={section} 
              index={index}
            />
          ))}
      </div>

      {/* Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="text-center pt-6 border-t border-gray-200"
      >
        <p className="text-sm text-gray-500">
          Generated on {new Date(website.createdAt).toLocaleDateString()} at{' '}
          {new Date(website.createdAt).toLocaleTimeString()}
        </p>
      </motion.div>
    </div>
  )
}