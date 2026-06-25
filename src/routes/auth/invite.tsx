import { useEffect, useState } from 'react'
import { createFileRoute, useNavigate, useSearch } from '@tanstack/react-router'
import { useForm } from '@tanstack/react-form'
import { z } from 'zod'
import { Loader2 } from 'lucide-react'

import { ROUTES } from '#/constants/ROUTES'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import FormField from '#/components/forms/form-field'
import LoadingSkeleton from '#/components/shared/loading-skeleton'

export const Route = createFileRoute('/auth/invite')({
  component: InviteVerificationPage,
  validateSearch: (search: Record<string, unknown>) => ({
    token: (search.token as string) || '',
  }),
})

const inviteSchema = z
  .object({
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  })

// Mock token validation - replace with actual API call
async function mockValidateToken(token: string): Promise<boolean> {
  return new Promise((resolve) => {
    setTimeout(() => {
      // Demo: only accept 'valid-token' for testing
      resolve(token === 'valid-token')
    }, 800)
  })
}

// Mock set password - replace with actual API call
async function mockSetPassword(
  _token: string,
  _password: string,
): Promise<boolean> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(true)
    }, 1000)
  })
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

function InviteVerificationPage() {
  const navigate = useNavigate()
  const search = useSearch({ from: '/auth/invite' })

  const [isValidatingToken, setIsValidatingToken] = useState(true)
  const [isTokenValid, setIsTokenValid] = useState(false)

  const form = useForm({
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
    validators: {
      onChange: inviteSchema,
      onSubmit: inviteSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        // TODO: Replace mockSetPassword with actual API call
        const success = await mockSetPassword(search.token, value.password)
        if (success) {
          navigate({ to: ROUTES.onboardingTotp, replace: true })
        }
      } catch (error) {
        console.error('Failed to set password:', error)
      }
    },
  })

  // Validate token on mount
  useEffect(() => {
    const validateToken = async () => {
      if (!search.token) {
        setIsTokenValid(false)
        setIsValidatingToken(false)
        return
      }

      try {
        // TODO: Replace mockValidateToken with actual API call
        const isValid = await mockValidateToken(search.token)
        setIsTokenValid(isValid)
      } catch (error) {
        console.error('Token validation failed:', error)
        setIsTokenValid(false)
      } finally {
        setIsValidatingToken(false)
      }
    }

    validateToken()
  }, [search.token])

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="surface-card w-full max-w-md p-6">
        {isValidatingToken ? (
          // Loading state
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-md bg-primary text-base font-bold text-primary-foreground">
                  S
                </span>
                <div>
                  <h1 className="heading-lg m-0">Welcome to Scaloo</h1>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <LoadingSkeleton variant="text-md" />
              </div>
              <div className="space-y-1.5">
                <LoadingSkeleton variant="block-md" />
              </div>
              <div className="space-y-1.5">
                <LoadingSkeleton variant="block-md" />
              </div>
            </div>
          </div>
        ) : !isTokenValid ? (
          // Invalid/expired token state
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-md bg-primary text-base font-bold text-primary-foreground">
                S
              </span>
              <div>
                <h1 className="heading-lg m-0">Link expired</h1>
              </div>
            </div>
            <p className="body-sm text-muted-foreground">
              This invite link has expired or has already been used. Ask your
              admin to send a new one.
            </p>
          </div>
        ) : (
          // Form state
          <form
            onSubmit={(e) => {
              e.preventDefault()
              form.handleSubmit()
            }}
            className="space-y-6"
          >
            <div>
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-md bg-primary text-base font-bold text-primary-foreground">
                  S
                </span>
                <div>
                  <h1 className="heading-lg m-0">Welcome to Scaloo</h1>
                </div>
              </div>
              <p className="body-sm mt-3 text-muted-foreground">
                You've been invited as an admin. Set a password to complete your
                account setup.
              </p>
            </div>

            <div className="space-y-4">
              <form.Subscribe selector={(state) => state.isSubmitting}>
                {(isSubmitting) => (
                  <>
                    <form.Field name="password">
                      {(field) => (
                        <FormField
                          label="Password"
                          htmlFor={field.name}
                          helper="Minimum 8 characters."
                          error={firstErrorMessage(field.state.meta.errors)}
                        >
                          <Input
                            id={field.name}
                            name={field.name}
                            type="password"
                            placeholder="Enter password"
                            value={field.state.value}
                            onChange={(e) => field.handleChange(e.target.value)}
                            onBlur={field.handleBlur}
                            disabled={isSubmitting}
                            aria-invalid={field.state.meta.errors.length > 0}
                            required
                          />
                        </FormField>
                      )}
                    </form.Field>

                    <form.Field name="confirmPassword">
                      {(field) => (
                        <FormField
                          label="Confirm Password"
                          htmlFor={field.name}
                          error={firstErrorMessage(field.state.meta.errors)}
                        >
                          <Input
                            id={field.name}
                            name={field.name}
                            type="password"
                            placeholder="Confirm password"
                            value={field.state.value}
                            onChange={(e) => field.handleChange(e.target.value)}
                            onBlur={field.handleBlur}
                            disabled={isSubmitting}
                            aria-invalid={field.state.meta.errors.length > 0}
                            required
                          />
                        </FormField>
                      )}
                    </form.Field>

                    <form.Subscribe
                      selector={(state) =>
                        [state.canSubmit, state.isSubmitting] as const
                      }
                    >
                      {([canSubmit, submitting]) => (
                        <Button
                          type="submit"
                          disabled={!canSubmit || submitting}
                          className="w-full"
                        >
                          {submitting ? (
                            <>
                              <Loader2 className="mr-2 size-4 animate-spin" />
                              Setting password...
                            </>
                          ) : (
                            'Set password & continue'
                          )}
                        </Button>
                      )}
                    </form.Subscribe>
                  </>
                )}
              </form.Subscribe>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
