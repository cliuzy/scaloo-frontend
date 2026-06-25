'use client'

import { useState } from 'react'
import { useForm } from '@tanstack/react-form'
import { z } from 'zod'
import { Copy, CheckCircle2, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '#/components/ui/dialog'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import FormField from '#/components/forms/form-field'
import { cn } from '#/lib/utils'

export interface AddContactModalProps {
  open: boolean
  loading?: boolean
  onClose: () => void
  onAdd: (data: {
    firstName: string
    lastName: string
    role: string
    email: string
    whatsappNumber: string
  }) => Promise<{
    accessLink: string
    password: string
  }>
}

function firstErrorMessage(errors: ReadonlyArray<unknown>): string | undefined {
  const first = errors[0]
  if (!first) return undefined
  if (typeof first === 'string') return first
  if (typeof first === 'object' && 'message' in first) {
    const message = (first as { message: unknown }).message
    if (typeof message === 'string') return message
  }
  return undefined
}

const addContactFormSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  role: z.string().min(1, 'Role is required'),
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Enter a valid email address'),
  whatsappNumber: z.string().min(7, 'Enter a valid WhatsApp number'),
})

// type AddContactFormData = z.infer<typeof addContactFormSchema>

export default function AddContactModal({
  open,
  loading = false,
  onClose,
  onAdd,
}: AddContactModalProps) {
  const [isSuccessState, setIsSuccessState] = useState(false)
  const [successData, setSuccessData] = useState<{
    accessLink: string
    password: string
  } | null>(null)

  const form = useForm({
    defaultValues: {
      firstName: '',
      lastName: '',
      role: '',
      email: '',
      whatsappNumber: '',
    },
    validators: {
      onChange: addContactFormSchema,
      onSubmit: addContactFormSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        const result = await onAdd(value)
        setSuccessData(result)
        setIsSuccessState(true)
      } catch (error) {
        toast.error('Failed to add contact')
      }
    },
  })

  const handleClose = () => {
    setIsSuccessState(false)
    setSuccessData(null)
    form.reset()
    onClose()
  }

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
    toast.success(`${label} copied to clipboard`)
  }

  if (isSuccessState && successData) {
    return (
      <Dialog
        open={open}
        onOpenChange={(nextOpen) => !nextOpen && handleClose()}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
              <CheckCircle2 className="h-6 w-6 text-green-600" />
            </div>
            <DialogTitle>Contact Added</DialogTitle>
            <DialogDescription>
              Share the access link and password with the contact
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Access Link */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Access Link</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={successData.accessLink}
                  className="flex-1 rounded border border-input bg-muted px-3 py-2 text-xs font-mono text-foreground outline-none"
                />
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  onClick={() =>
                    handleCopy(successData.accessLink, 'Access link')
                  }
                  title="Copy access link"
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Password</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={successData.password}
                  className="flex-1 rounded border border-input bg-muted px-3 py-2 text-sm font-mono font-semibold text-foreground outline-none"
                />
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  onClick={() => handleCopy(successData.password, 'Password')}
                  title="Copy password"
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Warning */}
            <div
              className={cn(
                'flex gap-3 rounded-lg px-4 py-3',
                'bg-amber-50 dark:bg-amber-950',
              )}
            >
              <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-amber-800 dark:text-amber-200">
                This password will not be shown again. Copy it now before
                closing.
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" className="w-full" onClick={handleClose}>
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && handleClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Brand Contact</DialogTitle>
          <DialogDescription>
            A unique access link and one-time password will be generated. Share
            both with the contact.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            e.stopPropagation()
            void form.handleSubmit()
          }}
          noValidate
          className="space-y-4"
        >
          {/* First Name */}
          <form.Field name="firstName">
            {(field) => {
              const showError =
                field.state.meta.isBlurred && field.state.meta.errors.length > 0
              return (
                <FormField
                  label="First Name"
                  htmlFor="first-name"
                  error={
                    showError
                      ? firstErrorMessage(field.state.meta.errors)
                      : undefined
                  }
                  required
                >
                  <Input
                    id="first-name"
                    name={field.name}
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    placeholder="John"
                    disabled={loading}
                  />
                </FormField>
              )
            }}
          </form.Field>

          {/* Last Name */}
          <form.Field name="lastName">
            {(field) => {
              const showError =
                field.state.meta.isBlurred && field.state.meta.errors.length > 0
              return (
                <FormField
                  label="Last Name"
                  htmlFor="last-name"
                  error={
                    showError
                      ? firstErrorMessage(field.state.meta.errors)
                      : undefined
                  }
                  required
                >
                  <Input
                    id="last-name"
                    name={field.name}
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    placeholder="Doe"
                    disabled={loading}
                  />
                </FormField>
              )
            }}
          </form.Field>

          {/* Role */}
          <form.Field name="role">
            {(field) => {
              const showError =
                field.state.meta.isBlurred && field.state.meta.errors.length > 0
              return (
                <FormField
                  label="Role"
                  htmlFor="role"
                  error={
                    showError
                      ? firstErrorMessage(field.state.meta.errors)
                      : undefined
                  }
                  required
                  helper="e.g., Account Manager, Billing Contact"
                >
                  <Input
                    id="role"
                    name={field.name}
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    placeholder="Role or title"
                    disabled={loading}
                  />
                </FormField>
              )
            }}
          </form.Field>

          {/* Email */}
          <form.Field name="email">
            {(field) => {
              const showError =
                field.state.meta.isBlurred && field.state.meta.errors.length > 0
              return (
                <FormField
                  label="Email"
                  htmlFor="email"
                  error={
                    showError
                      ? firstErrorMessage(field.state.meta.errors)
                      : undefined
                  }
                  required
                >
                  <Input
                    id="email"
                    name={field.name}
                    type="email"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    placeholder="john@example.com"
                    disabled={loading}
                  />
                </FormField>
              )
            }}
          </form.Field>

          {/* WhatsApp Number */}
          <form.Field name="whatsappNumber">
            {(field) => {
              const showError =
                field.state.meta.isBlurred && field.state.meta.errors.length > 0
              return (
                <FormField
                  label="WhatsApp Number"
                  htmlFor="whatsapp"
                  error={
                    showError
                      ? firstErrorMessage(field.state.meta.errors)
                      : undefined
                  }
                  required
                >
                  <Input
                    id="whatsapp"
                    name={field.name}
                    type="tel"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    placeholder="+234 800 000 0000"
                    disabled={loading}
                  />
                </FormField>
              )
            }}
          </form.Field>

          {/* Footer */}
          <DialogFooter className="flex gap-2 pt-4">
            <Button
              type="button"
              variant="ghost"
              onClick={handleClose}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Adding...' : 'Add Contact'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
