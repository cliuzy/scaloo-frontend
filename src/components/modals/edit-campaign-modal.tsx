import { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '#/components/ui/dialog'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '#/components/ui/popover'
import { Calendar } from '#/components/ui/calendar'
import CharacterCounter from '#/components/forms/character-counter'
import FormField from '#/components/forms/form-field'
import { Spinner } from '#/components/ui/spinner'
import { format } from 'date-fns'
import { ChevronDown, Calendar as CalendarIcon } from 'lucide-react'

export type UrgencyLevel = 'Low' | 'Medium' | 'High'

export interface Campaign {
  id: string
  name: string
  brand: string
  pipelineType: string
  urgency: UrgencyLevel
  cycleLengthDefault: number
  endDate: Date
  totalBudget: number
}

export interface EditCampaignModalProps {
  open: boolean
  campaign?: Campaign
  loading?: boolean
  onClose: () => void
  onSave: (data: Partial<Campaign>) => Promise<void>
}

const URGENCY_OPTIONS: UrgencyLevel[] = ['Low', 'Medium', 'High']

export default function EditCampaignModal({
  open,
  campaign,
  loading = false,
  onClose,
  onSave,
}: EditCampaignModalProps) {
  const [formData, setFormData] = useState<Partial<Campaign>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [openDate, setOpenDate] = useState(false)

  useEffect(() => {
    if (open && campaign) {
      setFormData({
        name: campaign.name,
        urgency: campaign.urgency,
        cycleLengthDefault: campaign.cycleLengthDefault,
        endDate: campaign.endDate,
      })
      setErrors({})
    }
  }, [open, campaign])

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.name?.trim()) {
      newErrors.name = 'Campaign name is required'
    }

    if (!formData.urgency) {
      newErrors.urgency = 'Urgency level is required'
    }

    if (
      !formData.cycleLengthDefault ||
      formData.cycleLengthDefault < 5 ||
      formData.cycleLengthDefault > 10
    ) {
      newErrors.cycleLengthDefault = 'Cycle length must be between 5 and 10'
    }

    if (!formData.endDate) {
      newErrors.endDate = 'End date is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    setIsSubmitting(true)
    try {
      await onSave(formData)
      onClose()
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!campaign) return null

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Campaign</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Campaign Name */}
          <FormField
            label="Campaign Name"
            htmlFor="campaign-name"
            error={errors.name}
          >
            <Input
              id="campaign-name"
              value={formData.name || ''}
              onChange={(e) => {
                const value = e.target.value.slice(0, 60)
                setFormData((prev) => ({ ...prev, name: value }))
              }}
              placeholder="Enter campaign name"
              maxLength={60}
            />
            <CharacterCounter value={formData.name || ''} max={60} />
          </FormField>

          {/* Urgency */}
          <FormField label="Urgency" error={errors.urgency}>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full justify-between"
                  type="button"
                >
                  <span>{formData.urgency || 'Select urgency level'}</span>
                  <ChevronDown className="h-4 w-4 opacity-50" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-full">
                <DropdownMenuRadioGroup
                  value={formData.urgency || ''}
                  onValueChange={(value) =>
                    setFormData((prev) => ({
                      ...prev,
                      urgency: value as UrgencyLevel,
                    }))
                  }
                >
                  {URGENCY_OPTIONS.map((option) => (
                    <DropdownMenuRadioItem key={option} value={option}>
                      {option}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </FormField>

          {/* Cycle Length */}
          <FormField
            label="Cycle Length (Days)"
            htmlFor="cycle-length"
            error={errors.cycleLengthDefault}
          >
            <Input
              id="cycle-length"
              type="number"
              value={formData.cycleLengthDefault || ''}
              onChange={(e) => {
                const value = Math.max(
                  5,
                  Math.min(10, Number(e.target.value) || 5),
                )
                setFormData((prev) => ({ ...prev, cycleLengthDefault: value }))
              }}
              min={5}
              max={10}
              placeholder="5-10"
            />
          </FormField>

          {/* End Date */}
          <FormField label="End Date" error={errors.endDate}>
            <Popover open={openDate} onOpenChange={setOpenDate}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full justify-between"
                  type="button"
                >
                  <span>
                    {formData.endDate
                      ? format(formData.endDate, 'MMM dd, yyyy')
                      : 'Pick a date'}
                  </span>
                  <CalendarIcon className="h-4 w-4 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={formData.endDate}
                  onSelect={(date) => {
                    setFormData((prev) => ({ ...prev, endDate: date }))
                    setOpenDate(false)
                  }}
                  disabled={(date) => date < new Date()}
                />
              </PopoverContent>
            </Popover>
          </FormField>

          {/* Read-only Fields */}
          <div className="space-y-3 rounded-lg bg-muted/50 p-3">
            <div className="grid grid-cols-2 gap-3">
              {/* Brand Name */}
              <div>
                <Label className="text-xs font-medium text-muted-foreground">
                  Brand
                </Label>
                <p className="mt-1 text-sm font-medium">{campaign.brand}</p>
              </div>

              {/* Pipeline Type Badge */}
              <div>
                <Label className="text-xs font-medium text-muted-foreground">
                  Pipeline Type
                </Label>
                <div className="mt-1">
                  <span className="inline-flex items-center rounded-full border border-primary bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                    {campaign.pipelineType}
                  </span>
                </div>
              </div>
            </div>

            {/* Total Budget */}
            <div>
              <Label className="text-xs font-medium text-muted-foreground">
                Total Budget
              </Label>
              <p className="mt-1 text-sm font-medium">
                ${campaign.totalBudget.toLocaleString()}
              </p>
            </div>
          </div>
        </form>

        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting || loading}
            className="min-w-[120px]"
          >
            {isSubmitting || loading ? (
              <>
                <Spinner className="mr-2 h-4 w-4" />
                Saving...
              </>
            ) : (
              'Save Changes'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
