/**
 * WebsiteGallery Component
 * 
 * Displays a grid of previously generated websites with preview cards.
 * Supports filtering, searching, and navigation to individual websites.
 */

'use client';

import React, { useState } from 'react';
import { 
  Calendar, 
  Eye, 
  MessageSquare, 
  Search, 
  Filter,
  Clock,
  CheckCircle,
  AlertCircle,
  Loader2,
  Trash2,
  ExternalLink
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Website, Section, Chat } from '@/types';

interface WebsiteGalleryProps {
  onSelectWebsite?: (website: Website) => void;
  onCreateNew?: () => void;
  className?: string;
}

const StatusIcon = ({ status }: { status: Website['status'] }) => {
  switch (status) {
    case 'COMPLETE':
      return <CheckCircle className="w-4 h-4 text-green-500" />;
    case 'GENERATING':
      return <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />;
    case 'ERROR':
      return <AlertCircle className="w-4 h-4 text-red-500" />;
    default:
      return <Clock className="w-4 h-4 text-gray-400" />;
  }
};

const StatusBadge = ({ status }: { status: Website['status'] }) => {
  const variants = {
    COMPLETE: 'bg-green-100 text-green-800',
    GENERATING: 'bg-blue-100 text-blue-800',
    ERROR: 'bg-red-100 text-red-800'
  };

  return (
    <Badge className={variants[status] || 'bg-gray-100 text-gray-800'}>
      <StatusIcon status={status} />
      <span className="ml-1 capitalize">{status.toLowerCase()}</span>
    </Badge>
  );
};

export const WebsiteGallery: React.FC<WebsiteGalleryProps> = ({
  onSelectWebsite,
  onCreateNew,
  className = ''
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | Website['status']>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'name'>('newest');

  const queryClient = useQueryClient();

  // Fetch websites
  const { data: websites = [], isLoading, error } = useQuery<Website[]>({
    queryKey: ['websites'],
    queryFn: async () => {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/websites`);
      if (!response.ok) throw new Error('Failed to fetch websites');
      return response.json();
    }
  });

  // Delete website mutation
  const deleteWebsiteMutation = useMutation({
    mutationFn: async (websiteId: string) => {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/websites/${websiteId}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete website');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['websites'] });
    }
  });

  // Filter and sort websites
  const filteredAndSortedWebsites = React.useMemo(() => {
    let filtered = websites.filter(website => {
      const matchesSearch = website.idea.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          website.title?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || website.status === statusFilter;
      return matchesSearch && matchesStatus;
    });

    // Sort websites
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'name':
          return (a.title || a.idea).localeCompare(b.title || b.idea);
        default:
          return 0;
      }
    });

    return filtered;
  }, [websites, searchTerm, statusFilter, sortBy]);

  const handleDeleteWebsite = (websiteId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this website? This action cannot be undone.')) {
      deleteWebsiteMutation.mutate(websiteId);
    }
  };

  if (isLoading) {
    return (
      <div className={`space-y-4 ${className}`}>
        <div className="flex justify-center py-8">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`text-center py-8 ${className}`}>
        <AlertCircle className="w-12 h-12 mx-auto mb-4 text-red-500" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Failed to load websites</h3>
        <p className="text-gray-600 mb-4">There was an error loading your website gallery.</p>
        <Button 
          onClick={() => queryClient.invalidateQueries({ queryKey: ['websites'] })}
          variant="outline"
        >
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Your Website Gallery</h2>
          <p className="text-gray-600">
            {websites.length} website{websites.length !== 1 ? 's' : ''} generated
          </p>
        </div>
        {onCreateNew && (
          <Button onClick={onCreateNew} className="w-full sm:w-auto">
            Create New Website
          </Button>
        )}
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              type="text"
              placeholder="Search websites..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        
        <div className="flex gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm"
          >
            <option value="all">All Status</option>
            <option value="COMPLETE">Complete</option>
            <option value="GENERATING">Generating</option>
            <option value="ERROR">Error</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="name">Name</option>
          </select>
        </div>
      </div>

      {/* Empty State */}
      {filteredAndSortedWebsites.length === 0 && (
        <div className="text-center py-12">
          <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <Eye className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {searchTerm || statusFilter !== 'all' ? 'No websites found' : 'No websites yet'}
          </h3>
          <p className="text-gray-600 mb-6">
            {searchTerm || statusFilter !== 'all' 
              ? 'Try adjusting your search or filters'
              : 'Create your first AI-generated website to get started'
            }
          </p>
          {onCreateNew && (searchTerm || statusFilter !== 'all') === false && (
            <Button onClick={onCreateNew}>
              Create Your First Website
            </Button>
          )}
        </div>
      )}

      {/* Website Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAndSortedWebsites.map((website) => (
          <Card 
            key={website.id} 
            className="hover:shadow-lg transition-shadow cursor-pointer group"
            onClick={() => onSelectWebsite?.(website)}
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <CardTitle className="text-lg line-clamp-2 group-hover:text-blue-600 transition-colors">
                  {website.title || website.idea}
                </CardTitle>
                <StatusBadge status={website.status} />
              </div>
            </CardHeader>

            <CardContent className="py-0">
              <p className="text-gray-600 text-sm line-clamp-3 mb-4">
                {website.idea}
              </p>

              <div className="flex items-center gap-4 text-sm text-gray-500">
                <div className="flex items-center gap-1">
                  <Eye className="w-4 h-4" />
                  <span>{website.sections.length} sections</span>
                </div>
                <div className="flex items-center gap-1">
                  <MessageSquare className="w-4 h-4" />
                  <span>{website.chats?.length || 0} chats</span>
                </div>
              </div>

              {/* Section Types Preview */}
              <div className="flex flex-wrap gap-1 mt-3">
                {website.sections.slice(0, 3).map((section) => (
                  <Badge 
                    key={section.id} 
                    variant="outline" 
                    className="text-xs"
                  >
                    {section.type.toLowerCase()}
                  </Badge>
                ))}
                {website.sections.length > 3 && (
                  <Badge variant="outline" className="text-xs">
                    +{website.sections.length - 3} more
                  </Badge>
                )}
              </div>
            </CardContent>

            <CardFooter className="pt-4 flex items-center justify-between">
              <div className="flex items-center gap-1 text-xs text-gray-500">
                <Calendar className="w-3 h-3" />
                <span>{new Date(website.createdAt).toLocaleDateString()}</span>
              </div>

              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    window.open(`/website/${website.id}`, '_blank');
                  }}
                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <ExternalLink className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => handleDeleteWebsite(website.id, e)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardFooter>
          </Card>
        ))}
      </div>

      {/* Load More (future enhancement) */}
      {filteredAndSortedWebsites.length >= 12 && (
        <div className="text-center py-6">
          <Button variant="outline">
            Load More Websites
          </Button>
        </div>
      )}
    </div>
  );
};

// Badge component (if not available in ui)
const Badge = ({ 
  children, 
  className = '', 
  variant = 'default' 
}: { 
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'outline';
}) => {
  const baseClasses = 'inline-flex items-center px-2 py-1 rounded-full text-xs font-medium';
  const variantClasses = {
    default: 'bg-gray-100 text-gray-800',
    outline: 'border border-gray-200 bg-white text-gray-700'
  };

  return (
    <span className={`${baseClasses} ${variantClasses[variant]} ${className}`}>
      {children}
    </span>
  );
};