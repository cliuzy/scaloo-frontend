'use client'

import { useState } from 'react'
import { Copy, Mail, MessageCircle, Plus } from 'lucide-react'
import { toast } from 'sonner'

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '#/components/ui/sheet'
import { Button } from '#/components/ui/button'
import { Badge } from '#/components/ui/badge'
import ConfirmModal from '#/components/modals/confirm-modal'

export interface BrandContact {
  id: string
  firstName: string
  lastName: string
  role: string
  email: string
  whatsappNumber: string
  isActive?: boolean
}

interface ContactInfoDrawerProps {
  open: boolean
  contacts: BrandContact[]
  onClose: () => void
  onAddContact?: () => void
  onRemoveContact?: (contactId: string) => void
  onRegeneratePassword?: (contactId: string) => void
}

export default function ContactInfoDrawer({
  open,
  contacts,
  onClose,
  onAddContact,
  onRemoveContact,
  onRegeneratePassword,
}: ContactInfoDrawerProps) {
  const [contactToRemove, setContactToRemove] = useState<string | null>(null)
  const [removeConfirmOpen, setRemoveConfirmOpen] = useState(false)
  const [contactToRegenerate, setContactToRegenerate] = useState<string | null>(
    null,
  )
  const [regenerateConfirmOpen, setRegenerateConfirmOpen] = useState(false)

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
    toast.success(`${label} copied to clipboard`)
  }

  const handleRemoveClick = (contactId: string) => {
    setContactToRemove(contactId)
    setRemoveConfirmOpen(true)
  }

  const handleConfirmRemove = () => {
    if (contactToRemove && onRemoveContact) {
      onRemoveContact(contactToRemove)
    }
    setRemoveConfirmOpen(false)
    setContactToRemove(null)
  }

  const handleRegenerateClick = (contactId: string) => {
    setContactToRegenerate(contactId)
    setRegenerateConfirmOpen(true)
  }

  const handleConfirmRegenerate = () => {
    if (contactToRegenerate && onRegeneratePassword) {
      onRegeneratePassword(contactToRegenerate)
    }
    setRegenerateConfirmOpen(false)
    setContactToRegenerate(null)
  }

  const contactToRemoveData = contacts.find((c) => c.id === contactToRemove)
  const contactToRegenerateData = contacts.find(
    (c) => c.id === contactToRegenerate,
  )

  return (
    <>
      <Sheet open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
        <SheetContent
          side="right"
          className="flex w-full flex-col sm:w-[400px]"
        >
          <SheetHeader>
            <SheetTitle>Brand Contacts</SheetTitle>
            <SheetDescription>
              Manage contact information for this brand
            </SheetDescription>
          </SheetHeader>

          {/* Contacts List */}
          <div className="flex-1 space-y-4 overflow-y-auto py-6">
            {contacts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <p className="text-sm text-muted-foreground">No contacts yet</p>
              </div>
            ) : (
              contacts.map((contact) => (
                <ContactCard
                  key={contact.id}
                  contact={contact}
                  onCopy={handleCopy}
                  onRemove={() => handleRemoveClick(contact.id)}
                  onRegenerate={() => handleRegenerateClick(contact.id)}
                />
              ))
            )}
          </div>

          {/* Footer */}
          <SheetFooter className="flex-col gap-2 border-t border-border pt-4 sm:flex-col">
            {contacts.length < 3 && (
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => {
                  onAddContact?.()
                  onClose()
                }}
              >
                <Plus className="mr-2 size-4" />
                Add Contact
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              className="w-full"
              onClick={onClose}
            >
              Done
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Remove Contact Confirmation */}
      <ConfirmModal
        open={removeConfirmOpen}
        title="Remove Contact"
        description={`Are you sure you want to remove ${contactToRemoveData?.firstName} ${contactToRemoveData?.lastName} from this brand? This action cannot be undone.`}
        confirmLabel="Remove"
        destructive
        onClose={() => setRemoveConfirmOpen(false)}
        onConfirm={handleConfirmRemove}
      />

      {/* Regenerate Password Confirmation */}
      <ConfirmModal
        open={regenerateConfirmOpen}
        title="Regenerate Password"
        description={`Generate a new password for ${contactToRegenerateData?.firstName} ${contactToRegenerateData?.lastName}? They will receive the new password via email.`}
        confirmLabel="Regenerate"
        onClose={() => setRegenerateConfirmOpen(false)}
        onConfirm={handleConfirmRegenerate}
      />
    </>
  )
}

/**
 * Contact Card - displays a single contact with actions
 */
function ContactCard({
  contact,
  onCopy,
  onRemove,
  onRegenerate,
}: {
  contact: BrandContact
  onCopy: (text: string, label: string) => void
  onRemove: () => void
  onRegenerate: () => void
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-4 space-y-4">
      {/* Name and Role */}
      <div>
        <p className="text-sm font-semibold">
          {contact.firstName} {contact.lastName}
        </p>
        <p className="text-xs text-muted-foreground">{contact.role}</p>
      </div>

      {/* Status Badge */}
      <div className="flex items-center gap-2">
        <Badge variant={contact.isActive ? 'default' : 'secondary'}>
          {contact.isActive ? 'Active' : 'Inactive'}
        </Badge>
      </div>

      {/* Contact Methods */}
      <div className="space-y-2">
        {/* Email */}
        <div className="flex items-center justify-between rounded bg-muted p-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <Mail className="size-4 text-muted-foreground flex-shrink-0" />
            <p className="text-xs truncate">{contact.email}</p>
          </div>
          <button
            type="button"
            onClick={() => onCopy(contact.email, 'Email')}
            className="ml-2 flex-shrink-0 text-muted-foreground hover:text-foreground transition-colors"
            aria-label={`Copy email`}
          >
            <Copy className="size-3.5" />
          </button>
        </div>

        {/* WhatsApp */}
        <div className="flex items-center justify-between rounded bg-muted p-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <MessageCircle className="size-4 text-muted-foreground flex-shrink-0" />
            <p className="text-xs truncate">{contact.whatsappNumber}</p>
          </div>
          <button
            type="button"
            onClick={() => onCopy(contact.whatsappNumber, 'WhatsApp number')}
            className="ml-2 flex-shrink-0 text-muted-foreground hover:text-foreground transition-colors"
            aria-label={`Copy WhatsApp number`}
          >
            <Copy className="size-3.5" />
          </button>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col gap-2 pt-2 border-t border-border">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="w-full"
          onClick={onRegenerate}
        >
          Regenerate Password
        </Button>
        <button
          type="button"
          onClick={onRemove}
          className="text-xs text-destructive hover:underline font-medium text-center py-1"
        >
          Remove Contact
        </button>
      </div>
    </div>
  )
}
