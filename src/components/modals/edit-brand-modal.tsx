'use client'

import { useState } from 'react'
import { useForm } from '@tanstack/react-form'
import { z } from 'zod'
import { ChevronDown, Mail, MessageCircle, Plus } from 'lucide-react'
import { toast } from 'sonner'

import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '#/components/ui/dialog'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { Textarea } from '#/components/ui/textarea'
import { Label } from '#/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '#/components/ui/collapsible'
import FormField from '#/components/forms/form-field'
import CharacterCounter from '#/components/forms/character-counter'
import { INDUSTRIES } from '#/constants/INDUSTRIES'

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

export interface BrandContact {
  id: string
  firstName: string
  lastName: string
  role: string
  email: string
  whatsappNumber: string
  isPrimary?: boolean
}

export interface BrandChangeHistory {
  id: string
  field: string
  oldValue: string
  newValue: string
  changedBy: string
  timestamp: Date
}

export interface Brand {
  id: string
  name: string
  shortcode: string
  industry: string
  description?: string
  website?: string
  primaryContactName: string
  contacts?: BrandContact[]
  changeHistory?: BrandChangeHistory[]
}

interface EditBrandModalProps {
  open: boolean
  brand: Brand
  loading?: boolean
  onClose: () => void
  onSave: (data: {
    name: string
    industry: string
    description?: string
    website?: string
    contacts: BrandContact[]
  }) => Promise<void>
}

// Zod schemas
const DESCRIPTION_LIMIT = 300

const editBrandFormSchema = z.object({
  name: z.string().min(1, 'Brand name is required'),
  industry: z.string().min(1, 'Industry is required'),
  description: z
    .string()
    .max(DESCRIPTION_LIMIT, `Maximum ${DESCRIPTION_LIMIT} characters`),
  website: z.string().url('Enter a valid website URL').or(z.literal('')),
})

export default function EditBrandModal({
  open,
  brand,
  loading = false,
  onClose,
  onSave,
}: EditBrandModalProps) {
  const [contacts, setContacts] = useState<BrandContact[]>(
    brand.contacts || [
      {
        id: '1',
        firstName: brand.primaryContactName.split(' ')[0],
        lastName: brand.primaryContactName.split(' ')[1] || '',
        role: 'Primary Contact',
        email: 'contact@brand.com',
        whatsappNumber: '+234',
        isPrimary: true,
      },
    ],
  )
  const [showAddContact, setShowAddContact] = useState(false)
  const [removeConfirm, setRemoveConfirm] = useState<string | null>(null)
  const [showChangeHistory, setShowChangeHistory] = useState(false)

  const form = useForm({
    defaultValues: {
      name: brand.name,
      industry: brand.industry,
      description: brand.description || '',
      website: brand.website || '',
    },
    validators: {
      onChange: editBrandFormSchema,
      onSubmit: editBrandFormSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        await onSave({
          name: value.name,
          industry: value.industry,
          description: value.description,
          website: value.website,
          contacts,
        })
        toast.success('Brand updated successfully')
        onClose()
      } catch (error) {
        toast.error('Failed to update brand')
      }
    },
  })

  const handleRemoveContact = (id: string) => {
    setContacts(contacts.filter((c) => c.id !== id))
    setRemoveConfirm(null)
  }

  const handleAddContact = (newContact: BrandContact) => {
    setContacts([...contacts, newContact])
    setShowAddContact(false)
  }

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Brand</DialogTitle>
        </DialogHeader>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            e.stopPropagation()
            void form.handleSubmit()
          }}
          noValidate
          className="space-y-6"
        >
          {/* Brand Details Section */}
          <div className="space-y-4 border-b border-border pb-6">
            <h3 className="text-sm font-semibold">Brand Details</h3>

            {/* Brand Name */}
            <form.Field name="name">
              {(field) => {
                const showError =
                  field.state.meta.isBlurred &&
                  field.state.meta.errors.length > 0
                return (
                  <FormField
                    label="Brand Name"
                    htmlFor="brand-name"
                    error={
                      showError
                        ? firstErrorMessage(field.state.meta.errors)
                        : undefined
                    }
                    required
                  >
                    <Input
                      id="brand-name"
                      name={field.name}
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                      placeholder="Enter brand name"
                      disabled={loading}
                    />
                  </FormField>
                )
              }}
            </form.Field>

            {/* Industry */}
            <form.Field name="industry">
              {(field) => {
                const showError =
                  field.state.meta.isBlurred &&
                  field.state.meta.errors.length > 0
                return (
                  <FormField
                    label="Industry"
                    htmlFor="industry"
                    error={
                      showError
                        ? firstErrorMessage(field.state.meta.errors)
                        : undefined
                    }
                    required
                  >
                    <Select
                      value={field.state.value}
                      onValueChange={(value) => field.handleChange(value)}
                      disabled={loading}
                    >
                      <SelectTrigger id="industry" onBlur={field.handleBlur}>
                        <SelectValue placeholder="Select an industry" />
                      </SelectTrigger>
                      <SelectContent>
                        {INDUSTRIES.map((industry) => (
                          <SelectItem key={industry} value={industry}>
                            {industry}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormField>
                )
              }}
            </form.Field>

            {/* Brand Description */}
            <form.Field name="description">
              {(field) => {
                const showError =
                  field.state.meta.isBlurred &&
                  field.state.meta.errors.length > 0
                return (
                  <FormField
                    label="Brand Description"
                    htmlFor="description"
                    error={
                      showError
                        ? firstErrorMessage(field.state.meta.errors)
                        : undefined
                    }
                  >
                    <div className="space-y-1.5">
                      <Textarea
                        id="description"
                        name={field.name}
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                        placeholder="Tell us about your brand..."
                        maxLength={DESCRIPTION_LIMIT}
                        disabled={loading}
                        rows={4}
                      />
                      <CharacterCounter
                        value={field.state.value}
                        max={DESCRIPTION_LIMIT}
                      />
                    </div>
                  </FormField>
                )
              }}
            </form.Field>

            {/* Brand Website */}
            <form.Field name="website">
              {(field) => {
                const showError =
                  field.state.meta.isBlurred &&
                  field.state.meta.errors.length > 0
                return (
                  <FormField
                    label="Brand Website"
                    htmlFor="website"
                    error={
                      showError
                        ? firstErrorMessage(field.state.meta.errors)
                        : undefined
                    }
                  >
                    <Input
                      id="website"
                      name={field.name}
                      type="url"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                      placeholder="https://example.com"
                      disabled={loading}
                    />
                  </FormField>
                )
              }}
            </form.Field>
          </div>

          {/* Brand Contacts Section */}
          <div className="space-y-4 border-b border-border pb-6">
            <h3 className="text-sm font-semibold">Brand Contacts</h3>

            {/* Contacts List */}
            <div className="space-y-3">
              {contacts.map((contact) => (
                <ContactCard
                  key={contact.id}
                  contact={contact}
                  isRemoving={removeConfirm === contact.id}
                  onConfirmRemove={() => handleRemoveContact(contact.id)}
                  onCancelRemove={() => setRemoveConfirm(null)}
                  onStartRemove={() => setRemoveConfirm(contact.id)}
                />
              ))}
            </div>

            {/* Add Contact Form */}
            {showAddContact && (
              <AddContactForm
                onAdd={handleAddContact}
                onCancel={() => setShowAddContact(false)}
              />
            )}

            {/* Add Contact Button */}
            {!showAddContact && contacts.length < 3 && (
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => setShowAddContact(true)}
                disabled={loading}
              >
                <Plus className="mr-2 size-4" />
                Add Contact
              </Button>
            )}
          </div>

          {/* Change History Section */}
          {brand.changeHistory && brand.changeHistory.length > 0 && (
            <div className="border-b border-border pb-6">
              <Collapsible
                open={showChangeHistory}
                onOpenChange={setShowChangeHistory}
              >
                <CollapsibleTrigger asChild>
                  <Button
                    variant="ghost"
                    className="w-full justify-between px-0 hover:bg-transparent"
                  >
                    <span className="text-sm font-semibold">
                      Change History
                    </span>
                    <ChevronDown
                      className={`size-4 transition-transform ${
                        showChangeHistory ? 'rotate-180' : ''
                      }`}
                    />
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="mt-3 space-y-2 max-h-64 overflow-y-auto">
                  {brand.changeHistory.map((change) => (
                    <div
                      key={change.id}
                      className="rounded bg-muted p-3 text-xs space-y-1"
                    >
                      <div className="font-medium">
                        {change.field}:{' '}
                        <span className="text-muted-foreground">
                          {change.oldValue}
                        </span>{' '}
                        → <span className="font-medium">{change.newValue}</span>
                      </div>
                      <div className="text-muted-foreground">
                        Changed by {change.changedBy} •{' '}
                        {new Date(change.timestamp).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </CollapsibleContent>
              </Collapsible>
            </div>
          )}

          {/* Footer Buttons */}
          <DialogFooter className="flex gap-2 pt-4">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

/**
 * Contact Card - displays a single contact with remove option
 */
function ContactCard({
  contact,
  isRemoving,
  onConfirmRemove,
  onCancelRemove,
  onStartRemove,
}: {
  contact: BrandContact
  isRemoving: boolean
  onConfirmRemove: () => void
  onCancelRemove: () => void
  onStartRemove: () => void
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-4 space-y-3">
      <div className="grid grid-cols-2 gap-4">
        {/* First Name */}
        <div>
          <Label className="text-xs text-muted-foreground">First Name</Label>
          <p className="text-sm font-medium">{contact.firstName}</p>
        </div>

        {/* Last Name */}
        <div>
          <Label className="text-xs text-muted-foreground">Last Name</Label>
          <p className="text-sm font-medium">{contact.lastName}</p>
        </div>

        {/* Role */}
        <div>
          <Label className="text-xs text-muted-foreground">Role</Label>
          <p className="text-sm font-medium">{contact.role}</p>
        </div>

        {/* Is Primary */}
        {contact.isPrimary && (
          <div>
            <Label className="text-xs text-muted-foreground">Status</Label>
            <p className="text-xs font-semibold text-primary">
              Primary Contact
            </p>
          </div>
        )}
      </div>

      {/* Contact Methods */}
      <div className="grid grid-cols-2 gap-4 border-t border-border pt-3">
        {/* Email */}
        <div className="flex items-start gap-2">
          <Mail className="mt-0.5 size-4 text-muted-foreground flex-shrink-0" />
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Email</p>
            <p className="text-xs truncate">{contact.email}</p>
          </div>
        </div>

        {/* WhatsApp */}
        <div className="flex items-start gap-2">
          <MessageCircle className="mt-0.5 size-4 text-muted-foreground flex-shrink-0" />
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">WhatsApp</p>
            <p className="text-xs truncate">{contact.whatsappNumber}</p>
          </div>
        </div>
      </div>

      {/* Remove Section */}
      <div className="border-t border-border pt-3">
        {isRemoving ? (
          <div className="space-y-2">
            <p className="text-sm text-foreground">
              Remove {contact.firstName} {contact.lastName}?
            </p>
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                variant="destructive"
                onClick={onConfirmRemove}
              >
                Yes, Remove
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={onCancelRemove}
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={onStartRemove}
            className="text-xs text-destructive hover:underline"
          >
            Remove
          </button>
        )}
      </div>
    </div>
  )
}

/**
 * Add Contact Form - inline form to add a new contact
 */
function AddContactForm({
  onAdd,
  onCancel,
}: {
  onAdd: (contact: BrandContact) => void
  onCancel: () => void
}) {
  const contactFormSchema = z.object({
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    role: z.string().min(1, 'Role is required'),
    email: z
      .string()
      .min(1, 'Email is required')
      .email('Enter a valid email address'),
    whatsappNumber: z.string().min(7, 'Enter a valid WhatsApp number'),
  })

  const form = useForm({
    defaultValues: {
      firstName: '',
      lastName: '',
      role: '',
      email: '',
      whatsappNumber: '',
    },
    validators: {
      onChange: contactFormSchema,
      onSubmit: contactFormSchema,
    },
    onSubmit: async ({ value }) => {
      onAdd({
        id: `contact-${Date.now()}`,
        firstName: value.firstName,
        lastName: value.lastName,
        role: value.role,
        email: value.email,
        whatsappNumber: value.whatsappNumber,
        isPrimary: false,
      })
    },
  })

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
        void form.handleSubmit()
      }}
      noValidate
      className="rounded-lg border-2 border-dashed border-border bg-muted/30 p-4 space-y-4"
    >
      <h4 className="text-sm font-semibold">New Contact</h4>

      {/* First Name */}
      <form.Field name="firstName">
        {(field) => {
          const showError =
            field.state.meta.isBlurred && field.state.meta.errors.length > 0
          return (
            <FormField
              label="First Name"
              htmlFor="new-first-name"
              error={
                showError
                  ? firstErrorMessage(field.state.meta.errors)
                  : undefined
              }
              required
            >
              <Input
                id="new-first-name"
                name={field.name}
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                placeholder="First name"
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
              htmlFor="new-last-name"
              error={
                showError
                  ? firstErrorMessage(field.state.meta.errors)
                  : undefined
              }
              required
            >
              <Input
                id="new-last-name"
                name={field.name}
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                placeholder="Last name"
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
              htmlFor="new-role"
              error={
                showError
                  ? firstErrorMessage(field.state.meta.errors)
                  : undefined
              }
              required
              helper="e.g., Account Manager, Billing Contact"
            >
              <Input
                id="new-role"
                name={field.name}
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                placeholder="Role or title"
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
              htmlFor="new-email"
              error={
                showError
                  ? firstErrorMessage(field.state.meta.errors)
                  : undefined
              }
              required
            >
              <Input
                id="new-email"
                name={field.name}
                type="email"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                placeholder="email@brand.com"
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
              htmlFor="new-whatsapp"
              error={
                showError
                  ? firstErrorMessage(field.state.meta.errors)
                  : undefined
              }
              required
            >
              <Input
                id="new-whatsapp"
                name={field.name}
                type="tel"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                placeholder="+234 800 000 0000"
              />
            </FormField>
          )
        }}
      </form.Field>

      {/* Action Buttons */}
      <div className="flex gap-2 pt-2">
        <Button type="submit" size="sm" className="flex-1">
          Save Contact
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="flex-1"
          onClick={onCancel}
        >
          Cancel
        </Button>
      </div>
    </form>
  )
}
