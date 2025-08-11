"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { useState } from "react"
import { Sparkles, Zap, AlertCircle, Info } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const formSchema = z.object({
  idea: z.string()
    .min(5, { message: "Website idea must be at least 5 characters long" })
    .max(500, { message: "Website idea must not exceed 500 characters" })
    .trim(),
  style: z.enum(['professional', 'creative', 'minimal']).optional(),
})

type FormData = z.infer<typeof formSchema>

interface WebsiteFormProps {
  onSubmit: (data: FormData) => Promise<void>
  isLoading?: boolean
  className?: string
}

export function WebsiteForm({ onSubmit, isLoading = false, className }: WebsiteFormProps) {
  const [selectedStyle, setSelectedStyle] = useState<'professional' | 'creative' | 'minimal'>('professional')

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      idea: "",
      style: 'professional',
    },
  })

  const handleSubmit = async (data: FormData) => {
    try {
      await onSubmit({
        ...data,
        style: selectedStyle,
      })
      form.reset()
    } catch (error) {
      console.error('Form submission error:', error)
    }
  }

  const styles = [
    {
      value: 'professional' as const,
      label: 'Professional',
      description: 'Clean, corporate design with structured layouts',
      color: 'blue',
    },
    {
      value: 'creative' as const,
      label: 'Creative',
      description: 'Artistic, vibrant design with unique elements',
      color: 'purple',
    },
    {
      value: 'minimal' as const,
      label: 'Minimal',
      description: 'Simple, clean design focusing on content',
      color: 'green',
    },
  ]

  return (
    <Card className={`w-full max-w-2xl ${className}`}>
      <CardHeader className="text-center space-y-4">
        <div className="flex items-center justify-center">
          <Sparkles className="w-8 h-8 text-blue-500 mr-2" />
          <CardTitle className="text-2xl font-bold text-gray-900">
            Create Your Website
          </CardTitle>
        </div>
        <p className="text-gray-600 text-sm">
          Describe your website idea and we&apos;ll generate a beautiful site with multiple sections
        </p>
      </CardHeader>

      <CardContent className="space-y-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            {/* Website Idea Input */}
            <FormField
              control={form.control}
              name="idea"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-semibold">Website Idea</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., A modern coffee shop with online ordering and menu showcase..."
                      {...field}
                      className="min-h-[48px]"
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormDescription>
                    Describe what kind of website you want to create (business, personal, portfolio, etc.)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Style Selection */}
            <div className="space-y-3">
              <FormLabel className="text-base font-semibold">Design Style</FormLabel>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {styles.map((style) => (
                  <button
                    key={style.value}
                    type="button"
                    onClick={() => setSelectedStyle(style.value)}
                    disabled={isLoading}
                    className={`
                      p-4 rounded-lg border-2 text-left transition-all duration-200
                      ${selectedStyle === style.value
                        ? `border-${style.color}-500 bg-${style.color}-50`
                        : 'border-gray-200 hover:border-gray-300'
                      }
                      ${isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                    `}
                  >
                    <h3 className="font-semibold text-sm text-gray-900 mb-1">
                      {style.label}
                    </h3>
                    <p className="text-xs text-gray-600">
                      {style.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Info Box */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
                <div className="space-y-1">
                  <h4 className="text-sm font-semibold text-blue-900">
                    What you&apos;ll get:
                  </h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Hero section with compelling introduction</li>
                    <li>• About section with your story</li>
                    <li>• Contact section with call-to-action</li>
                    <li>• Fully responsive design</li>
                    <li>• Export as HTML for any platform</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isLoading || !form.formState.isValid}
              className="w-full h-12 text-base font-semibold"
            >
              {isLoading ? (
                <>
                  <Zap className="w-4 h-4 mr-2 animate-spin" />
                  Generating Your Website...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Generate Website
                </>
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}