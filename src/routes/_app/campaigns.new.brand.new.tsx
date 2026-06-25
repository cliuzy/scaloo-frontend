import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { useForm } from '@tanstack/react-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { CheckCircle2 } from 'lucide-react'

import { CAMPAIGN_STEPS } from '#/constants/CAMPAIGN_STEPS'
import { INDUSTRIES } from '#/constants/INDUSTRIES'
import { ROUTES } from '#/constants/ROUTES'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'
import { Textarea } from '#/components/ui/textarea'
import CharacterCounter from '#/components/forms/character-counter'
import FormField from '#/components/forms/form-field'
import Stepper from '#/components/forms/stepper'

export const Route = createFileRoute('/_app/campaigns/new/brand/new')({
  component: NewBrandFormStep,
})

const DESCRIPTION_LIMIT = 300
const SIMULATED_LATENCY_MS = 800

const websiteSchema = z.union([
  z.literal(''),
  z.string().url('Enter a valid URL'),
])

const newBrandSchema = z.object({
  brandName: z.string().min(1, 'Brand name is required'),
  industry: z.string().min(1, 'Select an industry'),
  description: z
    .string()
    .max(DESCRIPTION_LIMIT, `Maximum ${DESCRIPTION_LIMIT} characters`),
  website: websiteSchema,
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  role: z.string().min(1, 'Role is required'),
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Enter a valid email address'),
  whatsappNumber: z.string().min(7, 'Enter a valid WhatsApp number'),
})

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

function generateShortcode(name: string): string {
  const cleaned = name.replace(/[^a-zA-Z]/g, '').toUpperCase()
  return cleaned.substring(0, 3) || 'BRD'
}

function NewBrandFormStep() {
  const navigate = useNavigate()

  const form = useForm({
    defaultValues: {
      brandName: '',
      industry: '',
      description: '',
      website: '',
      firstName: '',
      lastName: '',
      role: '',
      email: '',
      whatsappNumber: '',
    },
    validators: {
      onChange: newBrandSchema,
      onSubmit: newBrandSchema,
    },
    onSubmit: async ({ value }) => {
      // Simulate /brands POST until the real endpoint exists.
      await new Promise((resolve) =>
        window.setTimeout(resolve, SIMULATED_LATENCY_MS),
      )
      const shortcode = generateShortcode(value.brandName)
      toast.info(`Brand created — shortcode: ${shortcode}`, {
        duration: 8000,
      })
      navigate({
        to: ROUTES.campaignsNewDetails,
        search: {
          brand: 'new',
          brandName: value.brandName,
          brandShortcode: shortcode,
        },
      })
    },
  })

  // Feedback build: clicking continue is a free pass — advance regardless of
  // validation, forwarding whatever brand name is present (with a fallback).
  const handleFreePass = () => {
    const name = form.state.values.brandName.trim() || 'New Brand'
    navigate({
      to: ROUTES.campaignsNewDetails,
      search: {
        brand: 'new',
        brandName: name,
        brandShortcode: generateShortcode(name),
      },
    })
  }

  return (
    <div className="mx-auto flex max-w-4xl flex-col">
      <Stepper steps={CAMPAIGN_STEPS} currentStep={0} />

      <div className="space-y-2">
        <h1 className="heading-xl m-0">Create a new brand</h1>
        <p className="body-md m-0 text-muted-foreground">
          Fill in the brand details and add your primary contact. You can add
          more contacts after the campaign is created.
        </p>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault()
          event.stopPropagation()
          void form.handleSubmit()
        }}
        noValidate
        className="mt-8 space-y-8"
      >
        <section className="space-y-4">
          <h2 className="heading-md m-0">Brand Details</h2>

          <form.Field name="brandName">
            {(field) => {
              const showError =
                field.state.meta.isBlurred && field.state.meta.errors.length > 0
              return (
                <FormField
                  label="Brand Name"
                  htmlFor={field.name}
                  required
                  error={
                    showError
                      ? firstErrorMessage(field.state.meta.errors)
                      : undefined
                  }
                >
                  <Input
                    id={field.name}
                    name={field.name}
                    type="text"
                    autoComplete="organization"
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                    onBlur={field.handleBlur}
                    aria-required
                    aria-invalid={showError}
                    required
                  />
                </FormField>
              )
            }}
          </form.Field>

          <form.Field name="industry">
            {(field) => {
              const showError =
                field.state.meta.isBlurred && field.state.meta.errors.length > 0
              return (
                <FormField
                  label="Industry"
                  htmlFor={field.name}
                  required
                  error={
                    showError
                      ? firstErrorMessage(field.state.meta.errors)
                      : undefined
                  }
                >
                  <Select
                    value={field.state.value || undefined}
                    onValueChange={(value) => field.handleChange(value)}
                  >
                    <SelectTrigger
                      id={field.name}
                      onBlur={field.handleBlur}
                      aria-required
                      aria-invalid={showError}
                    >
                      <SelectValue placeholder="Choose industry" />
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

          <form.Field name="description">
            {(field) => {
              const showError =
                field.state.meta.isBlurred && field.state.meta.errors.length > 0
              return (
                <FormField
                  label="Brand Description"
                  htmlFor={field.name}
                  error={
                    showError
                      ? firstErrorMessage(field.state.meta.errors)
                      : undefined
                  }
                >
                  <Textarea
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                    onBlur={field.handleBlur}
                    maxLength={DESCRIPTION_LIMIT}
                    rows={4}
                    aria-invalid={showError}
                  />
                  <CharacterCounter
                    value={field.state.value}
                    max={DESCRIPTION_LIMIT}
                  />
                </FormField>
              )
            }}
          </form.Field>

          <form.Field name="website">
            {(field) => {
              const isBlurred = field.state.meta.isBlurred
              const hasError = field.state.meta.errors.length > 0
              const value = field.state.value
              const showError = isBlurred && hasError
              const showValid = isBlurred && !hasError && value !== ''
              return (
                <FormField
                  label="Brand Website"
                  htmlFor={field.name}
                  error={
                    showError
                      ? firstErrorMessage(field.state.meta.errors)
                      : undefined
                  }
                >
                  <div className="relative">
                    <Input
                      id={field.name}
                      name={field.name}
                      type="url"
                      inputMode="url"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      placeholder="https://example.com"
                      value={value}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      onBlur={field.handleBlur}
                      aria-invalid={showError}
                      className={showValid ? 'pr-9' : undefined}
                    />
                    {showValid && (
                      <CheckCircle2
                        aria-label="Valid URL"
                        className="absolute top-1/2 right-3 size-4 -translate-y-1/2 text-(--status-active-text)"
                      />
                    )}
                  </div>
                </FormField>
              )
            }}
          </form.Field>
        </section>

        <section className="space-y-4">
          <div>
            <h2 className="heading-md m-0">Primary Contact</h2>
            <p className="body-sm m-0">
              Add at least one person from the brand. They can be given access
              to view campaign dashboards.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <form.Field name="firstName">
              {(field) => {
                const showError =
                  field.state.meta.isBlurred &&
                  field.state.meta.errors.length > 0
                return (
                  <FormField
                    label="First Name"
                    htmlFor={field.name}
                    required
                    error={
                      showError
                        ? firstErrorMessage(field.state.meta.errors)
                        : undefined
                    }
                  >
                    <Input
                      id={field.name}
                      name={field.name}
                      type="text"
                      autoComplete="given-name"
                      value={field.state.value}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      onBlur={field.handleBlur}
                      aria-required
                      aria-invalid={showError}
                      required
                    />
                  </FormField>
                )
              }}
            </form.Field>

            <form.Field name="lastName">
              {(field) => {
                const showError =
                  field.state.meta.isBlurred &&
                  field.state.meta.errors.length > 0
                return (
                  <FormField
                    label="Last Name"
                    htmlFor={field.name}
                    required
                    error={
                      showError
                        ? firstErrorMessage(field.state.meta.errors)
                        : undefined
                    }
                  >
                    <Input
                      id={field.name}
                      name={field.name}
                      type="text"
                      autoComplete="family-name"
                      value={field.state.value}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      onBlur={field.handleBlur}
                      aria-required
                      aria-invalid={showError}
                      required
                    />
                  </FormField>
                )
              }}
            </form.Field>

            <form.Field name="role">
              {(field) => {
                const showError =
                  field.state.meta.isBlurred &&
                  field.state.meta.errors.length > 0
                return (
                  <FormField
                    label="Role"
                    htmlFor={field.name}
                    required
                    helper="e.g. CMO, Marketing Manager, Brand Lead"
                    error={
                      showError
                        ? firstErrorMessage(field.state.meta.errors)
                        : undefined
                    }
                  >
                    <Input
                      id={field.name}
                      name={field.name}
                      type="text"
                      autoComplete="organization-title"
                      value={field.state.value}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      onBlur={field.handleBlur}
                      aria-required
                      aria-invalid={showError}
                      required
                    />
                  </FormField>
                )
              }}
            </form.Field>

            <form.Field name="email">
              {(field) => {
                const showError =
                  field.state.meta.isBlurred &&
                  field.state.meta.errors.length > 0
                return (
                  <FormField
                    label="Email"
                    htmlFor={field.name}
                    required
                    error={
                      showError
                        ? firstErrorMessage(field.state.meta.errors)
                        : undefined
                    }
                  >
                    <Input
                      id={field.name}
                      name={field.name}
                      type="email"
                      autoComplete="email"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      value={field.state.value}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      onBlur={field.handleBlur}
                      aria-required
                      aria-invalid={showError}
                      required
                    />
                  </FormField>
                )
              }}
            </form.Field>

            <form.Field name="whatsappNumber">
              {(field) => {
                const showError =
                  field.state.meta.isBlurred &&
                  field.state.meta.errors.length > 0
                return (
                  <FormField
                    label="WhatsApp Number"
                    htmlFor={field.name}
                    required
                    error={
                      showError
                        ? firstErrorMessage(field.state.meta.errors)
                        : undefined
                    }
                  >
                    <Input
                      id={field.name}
                      name={field.name}
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="+234 800 000 0000"
                      value={field.state.value}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      onBlur={field.handleBlur}
                      aria-required
                      aria-invalid={showError}
                      required
                    />
                  </FormField>
                )
              }}
            </form.Field>
          </div>

          <p className="body-sm m-0">
            More contacts can be added from the brand profile after creation.
          </p>
        </section>

        <div className="flex items-center justify-end gap-3 border-t border-border pt-6">
          <Button asChild variant="ghost">
            <Link to={ROUTES.dashboard}>Cancel</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to={ROUTES.campaignsNew}>Back</Link>
          </Button>
          <Button type="button" onClick={handleFreePass}>
            Create Brand &amp; Continue
          </Button>
        </div>
      </form>
    </div>
  )
}
