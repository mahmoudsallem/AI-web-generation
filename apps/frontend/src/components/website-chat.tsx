/**
 * WebsiteChat Component
 * 
 * Interactive chat interface for refining website sections with local responses.
 * Provides local dummy responses and section refinement suggestions.
 */

'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Bot, User, Loader2, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Website, Section } from '@/types';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  metadata?: any;
}

interface WebsiteChatProps {
  websiteId: string;
  website: Website;
  onSectionUpdate: (sections: Section[]) => void;
  onWebsiteUpdate?: (website: Partial<Website>) => void;
}

// Local response generation function
const generateLocalResponse = (userInput: string, website: Website): string => {
  const input = userInput.toLowerCase();
  
  // Analyze user intent and generate appropriate responses
  if (input.includes('hero') || input.includes('title') || input.includes('headline')) {
    return `I can help you improve the hero section! Here are some suggestions for making it more compelling:

• Use action-oriented language that speaks directly to your audience
• Highlight your unique value proposition clearly
• Include a strong call-to-action button

Would you like me to update your hero section with more engaging content based on "${website.idea}"?`;
  }
  
  if (input.includes('about') || input.includes('story') || input.includes('background')) {
    return `Great idea to refine the about section! Here are some ways to make it more engaging:

• Tell your story in a way that connects with your audience
• Focus on the problem you solve and why it matters
• Include your mission and what drives you

I can help rewrite your about section to better reflect your brand and connect with visitors.`;
  }
  
  if (input.includes('contact') || input.includes('reach') || input.includes('connect')) {
    return `Excellent! A strong contact section is crucial for conversions. Here are some suggestions:

• Make it easy for visitors to get in touch
• Include multiple contact methods (email, phone, social)
• Add a clear call-to-action encouraging contact
• Consider adding business hours or response time expectations

Would you like me to enhance your contact section?`;
  }
  
  if (input.includes('color') || input.includes('design') || input.includes('style')) {
    return `I understand you want to improve the design! While I can't change visual styling directly, I can help you:

• Refine the content to better match your desired style
• Suggest content structure that works well with different design approaches
• Improve the tone and voice to align with your brand

What specific aspect of the content would you like me to help improve?`;
  }
  
  if (input.includes('pricing') || input.includes('price') || input.includes('cost')) {
    return `Adding a pricing section is a great idea! Here's what I can help you create:

• Clear pricing tiers that match your audience needs
• Feature comparisons to help visitors choose
• Compelling value propositions for each option
• Clear call-to-action buttons for each tier

Let me know if you'd like me to add a pricing section to your website!`;
  }
  
  if (input.includes('testimonial') || input.includes('review') || input.includes('feedback')) {
    return `Testimonials are powerful for building trust! I can help you create:

• A testimonials section with compelling customer stories
• Review highlights that showcase your strengths
• Social proof elements that build credibility
• Client success stories that demonstrate value

Would you like me to add a testimonials section to your website?`;
  }
  
  // General helpful response
  return `I'm here to help you improve your website! I can assist with:

• Refining section content to be more engaging
• Adding new sections like pricing, testimonials, or features
• Improving the tone and messaging throughout your site
• Making your content more compelling for your target audience

Based on your "${website.idea}" concept, what specific improvements would you like to make? Just let me know which section you'd like to work on or what new content you'd like to add!`;
};

export const WebsiteChat: React.FC<WebsiteChatProps> = ({
  websiteId,
  website,
  onSectionUpdate,
  onWebsiteUpdate
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingMessage, setStreamingMessage] = useState('');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  
  const [isLoading, setIsLoading] = useState(false);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingMessage]);

  const loadChatHistory = useCallback(async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/websites/${websiteId}/chat`);
      if (response.ok) {
        const chatHistory = await response.json();
        setMessages(chatHistory.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.createdAt)
        })));
      }
    } catch (err) {
      console.error('Failed to load chat history:', err);
    }
  }, [websiteId]);

  // Load chat history on mount
  useEffect(() => {
    loadChatHistory();
  }, [loadChatHistory]);

  const saveChatMessage = async (message: ChatMessage) => {
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/websites/${websiteId}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: message.role,
          content: message.content,
          metadata: message.metadata
        })
      });
    } catch (err) {
      console.error('Failed to save chat message:', err);
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: inputMessage.trim(),
      timestamp: new Date(),
      metadata: { websiteId }
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsStreaming(true);
    setStreamingMessage('');
    setIsLoading(true);

    try {
      // Save user message
      await saveChatMessage(userMessage);

      // Generate local response based on user input
      const response = generateLocalResponse(userMessage.content, website);
      
      // Simulate streaming response
      let currentText = '';
      for (let i = 0; i < response.length; i += 3) {
        currentText += response.slice(i, i + 3);
        setStreamingMessage(currentText);
        await new Promise(resolve => setTimeout(resolve, 50));
      }

      // Create final AI message
      const aiMessage: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: response,
        timestamp: new Date(),
        metadata: { websiteId }
      };

      setMessages(prev => [...prev, aiMessage]);
      setStreamingMessage('');

      // Save AI message
      await saveChatMessage(aiMessage);

      // Try to parse response for section updates
      await handleSectionUpdates(response);

    } catch (err) {
      console.error('Chat error:', err);
      const errorMessage: ChatMessage = {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content: 'Sorry, I encountered an error while processing your request. Please try again.',
        timestamp: new Date(),
        metadata: { websiteId, error: true }
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsStreaming(false);
      setStreamingMessage('');
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleSectionUpdates = async (response: string) => {
    try {
      // Try to extract JSON from the response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        
        if (parsed.sections && Array.isArray(parsed.sections)) {
          // Update sections with version increment
          const updatedSections = parsed.sections.map((section: any, index: number) => ({
            id: website.sections[index]?.id || `new-${Date.now()}-${index}`,
            title: section.title,
            content: section.content,
            type: section.type?.toUpperCase() || 'ABOUT',
            order: section.order || index + 1,
            version: (website.sections[index]?.version || 0) + 1
          }));

          onSectionUpdate(updatedSections);

          // Auto-save sections
          await fetch(`${process.env.NEXT_PUBLIC_API_URL}/websites/${websiteId}/sections`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sections: updatedSections })
          });
        }

        // Update website title if provided
        if (parsed.title && parsed.title !== website.title) {
          onWebsiteUpdate?.({ title: parsed.title });
        }
      }
    } catch (err) {
      // Silent fail - response might not contain JSON
      console.debug('No structured updates found in response');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const clearChat = async () => {
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/websites/${websiteId}/chat`, { method: 'DELETE' });
      setMessages([]);
    } catch (err) {
      console.error('Failed to clear chat:', err);
    }
  };


  return (
    <Card className="w-full max-w-2xl h-[600px] flex flex-col">
      <CardHeader className="flex-shrink-0">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Bot className="w-5 h-5" />
            AI Website Assistant
          </CardTitle>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">
              LOCAL MODEL
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={clearChat}
              disabled={messages.length === 0}
            >
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          Chat with AI to refine your website sections. Changes are applied automatically.
        </p>
      </CardHeader>

      <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-muted-foreground py-8">
            <Bot className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>Start a conversation to refine your website!</p>
            <p className="text-sm mt-2">
              Try: &ldquo;Make the hero section more compelling&rdquo; or &ldquo;Add a pricing table&rdquo;
            </p>
          </div>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex items-start gap-3 ${
              message.role === 'user' ? 'flex-row-reverse' : 'flex-row'
            }`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              message.role === 'user' 
                ? 'bg-blue-100 text-blue-600' 
                : 'bg-green-100 text-green-600'
            }`}>
              {message.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>
            <div className={`max-w-[70%] p-3 rounded-lg ${
              message.role === 'user'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-900'
            }`}>
              <div className="whitespace-pre-wrap">{message.content}</div>
              <div className="text-xs opacity-70 mt-1">
                {message.timestamp.toLocaleTimeString()}
              </div>
            </div>
          </div>
        ))}

        {/* Streaming message */}
        {streamingMessage && (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
              <Bot className="w-4 h-4" />
            </div>
            <div className="max-w-[70%] p-3 rounded-lg bg-gray-100 text-gray-900">
              <div className="whitespace-pre-wrap">{streamingMessage}</div>
              <div className="flex items-center gap-1 text-xs text-green-600 mt-1">
                <Loader2 className="w-3 h-3 animate-spin" />
                Typing...
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </CardContent>

      <CardFooter className="flex-shrink-0 p-4">
        <div className="flex w-full gap-2">
          <Input
            ref={inputRef}
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask me to refine your website sections..."
            disabled={isLoading || isStreaming}
            className="flex-1"
          />
          <Button
            onClick={handleSendMessage}
            disabled={!inputMessage.trim() || isLoading || isStreaming}
            size="icon"
          >
            {isLoading || isStreaming ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
};