import { useState } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { useForm } from '@tanstack/react-form'
import { z } from 'zod'
import { CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react'

import { ROUTES } from '#/constants/ROUTES'
import { cn } from '#/lib/utils'
import { Button } from '#/components/ui/button'
import { Card, CardContent } from '#/components/ui/card'
import { Input } from '#/components/ui/input'
import FormField from '#/components/forms/form-field'

export const Route = createFileRoute('/register')({
  component: RegisterPage,
})

// Demo: emails in this set return the "already exists" error. Real backend
// 409 conflicts replace this once the /auth/register endpoint exists.
const TAKEN_EMAILS = new Set(['taken@scaloo.test'])
const SIMULATED_LATENCY_MS = 700

const registerSchema = z
  .object({
    name: z.string().min(1, 'Full name is required'),
    email: z
      .string()
      .min(1, 'Email is required')
      .email('Enter a valid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match.",
    path: ['confirmPassword'],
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

function BrandPanel() {
  return (
    <div className="hidden flex-col bg-(--sidebar-bg) p-12 text-(--sidebar-text-active) lg:flex lg:flex-1">
      <div className="flex items-center gap-3">
        <span className="flex size-9 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground">
          S
        </span>
        <span className="text-base font-semibold">Scaloo</span>
      </div>
      <div className="flex flex-1 items-center">
        <div className="max-w-md">
          <h2 className="text-2xl leading-tight font-bold">
            Run campaigns that reward the right humans.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-(--sidebar-text)">
            The operational console where brands, campaign managers, and talent
            meet. Once your account is approved, you&apos;ll see the campaigns
            you can apply to.
          </p>
        </div>
      </div>
      <p className="text-xs text-(--sidebar-text)">
        © {new Date().getFullYear()} Scaloo
      </p>
    </div>
  )
}

function PasswordInput({
  id,
  value,
  onChange,
  onBlur,
  disabled,
  ariaInvalid,
  ariaDescribedBy,
  autoComplete,
}: {
  id: string
  value: string
  onChange: (next: string) => void
  onBlur: () => void
  disabled?: boolean
  ariaInvalid?: boolean
  ariaDescribedBy?: string
  autoComplete?: string
}) {
  const [shown, setShown] = useState(false)
  return (
    <div className="relative">
      <Input
        id={id}
        type={shown ? 'text' : 'password'}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        disabled={disabled}
        autoComplete={autoComplete}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        className="pr-10"
      />
      <button
        type="button"
        onClick={() => setShown((prev) => !prev)}
        disabled={disabled}
        aria-label={shown ? 'Hide password' : 'Show password'}
        aria-pressed={shown}
        className={cn(
          'absolute top-1/2 right-2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors',
          'hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          'disabled:cursor-not-allowed disabled:opacity-50',
        )}
      >
        {shown ? (
          <EyeOff aria-hidden className="size-4" />
        ) : (
          <Eye aria-hidden className="size-4" />
        )}
      </button>
    </div>
  )
}

function SuccessCard() {
  return (
    <Card className="w-full rounded-lg">
      <CardContent className="flex flex-col items-center gap-4 p-6 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-(--status-active-bg) text-(--status-active-text)">
          <CheckCircle2 aria-hidden className="size-6" />
        </span>
        <h1 className="heading-xl m-0">You&apos;re registered</h1>
        <p className="body-md m-0 text-muted-foreground">
          We&apos;ll send you an email when your account has been approved. Keep
          an eye on your inbox.
        </p>
        <Button asChild variant="outline" className="mt-2">
          <Link to={ROUTES.login}>Back to sign in</Link>
        </Button>
      </CardContent>
    </Card>
  )
}

function RegisterForm({ onSuccess }: { onSuccess: () => void }) {
  const [serverEmailError, setServerEmailError] = useState<string | null>(null)

  const form = useForm({
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
    validators: {
      onChange: registerSchema,
      onSubmit: registerSchema,
    },
    onSubmit: async ({ value }) => {
      setServerEmailError(null)
      // Simulate /auth/register latency until the real endpoint exists.
      await new Promise((resolve) =>
        window.setTimeout(resolve, SIMULATED_LATENCY_MS),
      )
      if (TAKEN_EMAILS.has(value.email.trim().toLowerCase())) {
        setServerEmailError('An account with this email already exists.')
        return
      }
      onSuccess()
    },
  })

  return (
    <Card className="w-full rounded-lg">
      <CardContent className="p-6">
        <div className="mb-6 space-y-2">
          <h1 className="heading-xl m-0">Create your Scaloo account</h1>
          <p className="body-md m-0 text-muted-foreground">
            Register to get started. Your account will be reviewed before you
            can access campaigns.
          </p>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault()
            event.stopPropagation()
            void form.handleSubmit()
          }}
          noValidate
          className="space-y-4"
        >
          <form.Subscribe selector={(state) => state.isSubmitting}>
            {(isSubmitting) => (
              <>
                <form.Field name="name">
                  {(field) => (
                    <FormField
                      label="Full name"
                      htmlFor={field.name}
                      error={firstErrorMessage(field.state.meta.errors)}
                    >
                      <Input
                        id={field.name}
                        name={field.name}
                        type="text"
                        autoComplete="name"
                        value={field.state.value}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                        onBlur={field.handleBlur}
                        disabled={isSubmitting}
                        aria-invalid={field.state.meta.errors.length > 0}
                        required
                      />
                    </FormField>
                  )}
                </form.Field>

                <form.Field name="email">
                  {(field) => {
                    const validationError = firstErrorMessage(
                      field.state.meta.errors,
                    )
                    const errorMessage =
                      validationError ?? serverEmailError ?? undefined
                    return (
                      <FormField
                        label="Email"
                        htmlFor={field.name}
                        error={errorMessage}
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
                          onChange={(event) => {
                            field.handleChange(event.target.value)
                            if (serverEmailError) setServerEmailError(null)
                          }}
                          onBlur={field.handleBlur}
                          disabled={isSubmitting}
                          aria-invalid={Boolean(errorMessage)}
                          required
                        />
                      </FormField>
                    )
                  }}
                </form.Field>

                <form.Field name="password">
                  {(field) => (
                    <FormField
                      label="Password"
                      htmlFor={field.name}
                      helper="Minimum 8 characters."
                      error={firstErrorMessage(field.state.meta.errors)}
                    >
                      <PasswordInput
                        id={field.name}
                        value={field.state.value}
                        onChange={field.handleChange}
                        onBlur={field.handleBlur}
                        disabled={isSubmitting}
                        autoComplete="new-password"
                        ariaInvalid={field.state.meta.errors.length > 0}
                      />
                    </FormField>
                  )}
                </form.Field>

                <form.Field name="confirmPassword">
                  {(field) => (
                    <FormField
                      label="Confirm password"
                      htmlFor={field.name}
                      error={firstErrorMessage(field.state.meta.errors)}
                    >
                      <PasswordInput
                        id={field.name}
                        value={field.state.value}
                        onChange={field.handleChange}
                        onBlur={field.handleBlur}
                        disabled={isSubmitting}
                        autoComplete="new-password"
                        ariaInvalid={field.state.meta.errors.length > 0}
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
                      size="lg"
                      className="w-full"
                      disabled={!canSubmit || submitting}
                    >
                      {submitting ? (
                        <Loader2
                          aria-label="Creating account"
                          className="size-4 animate-spin"
                        />
                      ) : (
                        'Create account'
                      )}
                    </Button>
                  )}
                </form.Subscribe>
              </>
            )}
          </form.Subscribe>
        </form>

        <p className="body-sm mt-4 text-center">
          Already have an account?{' '}
          <Link
            to={ROUTES.login}
            className="font-medium text-primary hover:underline"
          >
            Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  )
}

function RegisterPage() {
  const [submitted, setSubmitted] = useState(false)

  return (
    <div className="flex min-h-screen bg-background">
      <BrandPanel />
      <div className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          {submitted ? (
            <SuccessCard />
          ) : (
            <RegisterForm onSuccess={() => setSubmitted(true)} />
          )}
        </div>
      </div>
    </div>
  )
}
