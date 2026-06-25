import { useState } from 'react'
import { createFileRoute, useNavigate, useSearch } from '@tanstack/react-router'
import { useForm } from '@tanstack/react-form'
import { z } from 'zod'
import { ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'

import { ROLES } from '#/constants/ROLES'
import type { Role } from '#/constants/ROLES'
import { ROUTES } from '#/constants/ROUTES'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { PasswordInput } from '#/components/ui/password-input'
import { Spinner } from '#/components/ui/spinner'
import { useAuth } from '#/hooks/useAuth'
import type { SessionUser } from '#/hooks/useAuth'
import FormField from '#/components/forms/form-field'
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '#/components/ui/input-otp'
import { AnimatedWordmark } from '#/components/shared/animated-wordmark'

export const Route = createFileRoute('/login')({
  component: LoginPage,
  validateSearch: (search: Record<string, unknown>) => ({
    redirect: (search.redirect as string) || undefined,
  }),
})

// Schemas
const emailPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

const totpSchema = z.object({
  code: z
    .string()
    .length(6, 'Code must be 6 digits')
    .regex(/^\d+$/, 'Code must contain only numbers'),
})

type EmailPasswordForm = z.infer<typeof emailPasswordSchema>
type TotpForm = z.infer<typeof totpSchema>

type LoginStep = 'credentials' | 'totp'

type LoginError =
  | 'invalid_credentials'
  | 'invalid_totp'
  | 'account_pending'
  | 'account_suspended'
  | null

interface LoginResponse {
  success: boolean
  user?: SessionUser
  totp_required?: boolean
  error?: LoginError
  require_totp_setup?: boolean
}

function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const search = useSearch({ from: '/login' })

  const [step, setStep] = useState<LoginStep>('credentials')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<LoginError>(null)

  // Credentials form
  const credentialsForm = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
    onSubmit: async ({ value }) => {
      await handleCredentialsSubmit(value)
    },
  })

  // TOTP form
  const totpForm = useForm({
    defaultValues: {
      code: '',
    },
    onSubmit: async ({ value }) => {
      await handleTotpSubmit(value)
    },
  })

  async function handleCredentialsSubmit(data: EmailPasswordForm) {
    setIsLoading(true)
    setError(null)

    try {
      // Mock authentication logic
      const result = mockLoginRequest(data)

      if (result.success && result.user) {
        if (result.totp_required) {
          setStep('totp')
        } else {
          login(result.user)
          handlePostLoginRedirect(result.user.role, result.require_totp_setup)
        }
      } else if (result.error) {
        setError(result.error)
      }
    } catch (err) {
      setError('invalid_credentials')
      console.error('Login error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  async function handleTotpSubmit(data: TotpForm) {
    setIsLoading(true)
    setError(null)

    try {
      const result = mockVerifyTotp(data.code)

      if (result.success && result.user) {
        login(result.user)
        handlePostLoginRedirect(result.user.role, result.require_totp_setup)
      } else if (result.error) {
        setError(result.error)
      }
    } catch (err) {
      setError('invalid_totp')
      console.error('TOTP verification error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  function handlePostLoginRedirect(role: Role, requireTotpSetup?: boolean) {
    // If TOTP setup is required, always redirect there first
    if (requireTotpSetup) {
      navigate({ to: ROUTES.onboardingTotp, replace: true })
      return
    }

    // If a redirect URL was provided via query params, use it
    if (search.redirect) {
      navigate({ to: search.redirect, replace: true })
      return
    }

    // Otherwise, seed path dynamically based on user's role and workspace context
    let defaultPath: string

    switch (role) {
      case ROLES.super_admin:
      case ROLES.admin:
        // Admins go to main dashboard
        defaultPath = ROUTES.dashboard
        break

      case ROLES.campaign_manager:
        // Campaign managers go directly to campaigns
        defaultPath = ROUTES.campaigns
        break

      case ROLES.talent:
        // Talent users live in the separate /talent/* shell.
        defaultPath = ROUTES.talentDashboard
        break

      default:
        // Fallback for any unknown roles
        defaultPath = ROUTES.dashboard
        break
    }

    navigate({ to: defaultPath, replace: true })
  }

  function handleBackToCredentials() {
    setStep('credentials')
    setError(null)
    totpForm.reset()
  }

  function handleForgotPassword() {
    toast('Password reset coming soon. Contact your admin.')
  }

  // Render account pending/suspended state
  if (error === 'account_pending') {
    return (
      <div className="flex min-h-screen flex-col md:flex-row">
        <div className="hidden w-full md:flex md:w-1/2 bg-gradient-to-br from-primary via-primary/80 to-primary/60 flex-col items-center justify-center p-8">
          <div className="text-center">
            <div className="mb-6">
              <AnimatedWordmark />
            </div>
          </div>
        </div>
        <div className="flex w-full flex-col items-center justify-center p-4 md:w-1/2">
          <div className="w-full max-w-md">
            <div className="mb-8 flex flex-col items-center text-center">
              <div className="mb-4 flex size-12 items-center justify-center rounded-lg bg-primary">
                <span className="text-lg font-bold text-primary-foreground">
                  S
                </span>
              </div>
              <h1 className="heading-lg mb-2">Account Pending</h1>
            </div>
            <p className="body-sm text-center text-muted-foreground">
              Your account is awaiting approval. You'll receive an email once
              approved.
            </p>
          </div>
        </div>
      </div>
    )
  }

  if (error === 'account_suspended') {
    return (
      <div className="flex min-h-screen flex-col md:flex-row">
        <div className="hidden w-full md:flex md:w-1/2 bg-gradient-to-br from-primary via-primary/80 to-primary/60 flex-col items-center justify-center p-8">
          <div className="text-center">
            <div className="mb-6">
              <AnimatedWordmark />
            </div>
          </div>
        </div>
        <div className="flex w-full flex-col items-center justify-center p-4 md:w-1/2">
          <div className="w-full max-w-md">
            <div className="mb-8 flex flex-col items-center text-center">
              <div className="mb-4 flex size-12 items-center justify-center rounded-lg bg-destructive">
                <span className="text-lg font-bold text-destructive-foreground">
                  !
                </span>
              </div>
              <h1 className="heading-lg mb-2">Account Suspended</h1>
            </div>
            <p className="body-sm text-center text-muted-foreground">
              Your account has been suspended. Contact your admin.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      {/* Left Panel - Branding */}
      <div className="hidden w-full md:flex md:w-1/2 bg-gradient-to-br from-primary via-primary/80 to-primary/60 flex-col items-center justify-center p-8">
        <div className="text-center">
          <div className="mb-6">
            <AnimatedWordmark />
          </div>
        </div>
      </div>

      {/* Right Panel - Login Card */}
      <div className="flex w-full flex-col items-center justify-center p-4 md:w-1/2">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="mb-8 flex flex-col items-center md:hidden">
            <div className="flex size-12 items-center justify-center rounded-lg bg-primary">
              <span className="text-lg font-bold text-primary-foreground">
                S
              </span>
            </div>
          </div>

          {/* Credentials Step */}
          {step === 'credentials' && (
            <>
              <div className="mb-8 text-center">
                <h1 className="heading-lg mb-2">Sign in to Scaloo</h1>
                <p className="body-sm text-muted-foreground">
                  Enter your credentials to access your workspace.
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  credentialsForm.handleSubmit()
                }}
                className="space-y-6"
              >
                {/* Email Field */}
                <credentialsForm.Field
                  name="email"
                  validators={{
                    onChange: ({ value }) => {
                      if (!value) return 'Email is required'
                      if (!value.includes('@')) return 'Invalid email address'
                      return undefined
                    },
                  }}
                  children={(field) => (
                    <FormField
                      label="Email"
                      htmlFor="email"
                      error={field.state.meta.errors[0]}
                    >
                      <Input
                        id="email"
                        type="email"
                        placeholder="you@example.com"
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                        disabled={isLoading}
                        autoFocus
                        required
                      />
                    </FormField>
                  )}
                />

                {/* Password Field */}
                <credentialsForm.Field
                  name="password"
                  validators={{
                    onChange: ({ value }) => {
                      if (!value) return 'Password is required'
                      return undefined
                    },
                  }}
                  children={(field) => (
                    <FormField
                      label="Password"
                      htmlFor="password"
                      error={field.state.meta.errors[0]}
                    >
                      <PasswordInput
                        id="password"
                        placeholder="••••••••"
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                        disabled={isLoading}
                        required
                      />
                    </FormField>
                  )}
                />

                {/* Credentials Error */}
                {error === 'invalid_credentials' && (
                  <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                    Email or password is incorrect
                  </div>
                )}

                {/* Sign In Button */}
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading && <Spinner className="mr-2" />}
                  {isLoading ? 'Signing in...' : 'Sign in'}
                </Button>

                {/* Forgot Password Link */}
                <div className="text-center">
                  <Button
                    type="button"
                    variant="link"
                    onClick={handleForgotPassword}
                    disabled={isLoading}
                  >
                    Forgot password?
                  </Button>
                </div>
              </form>
            </>
          )}

          {/* TOTP Step */}
          {step === 'totp' && (
            <>
              <div className="mb-8 text-center">
                <h1 className="heading-lg mb-2">Two-factor verification</h1>
                <p className="body-sm text-muted-foreground">
                  Open your authenticator app and enter the 6-digit code for
                  Scaloo.
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  totpForm.handleSubmit()
                }}
                className="space-y-6"
              >
                {/* TOTP Code Input */}
                <totpForm.Field
                  name="code"
                  validators={{
                    onChange: ({ value }) => {
                      if (!value) return undefined
                      if (!/^\d{0,6}$/.test(value))
                        return 'Code must contain only numbers'
                      if (value.length === 6 && !/^\d{6}$/.test(value))
                        return 'Code must be 6 digits'
                      return undefined
                    },
                  }}
                  children={(field) => (
                    <FormField
                      label="6-digit code"
                      error={field.state.meta.errors[0]}
                    >
                      <div className="flex justify-center">
                        <InputOTP
                          maxLength={6}
                          value={field.state.value}
                          onChange={(value) => {
                            field.handleChange(value)
                            // Auto-submit on 6th digit
                            if (value.length === 6) {
                              setTimeout(() => totpForm.handleSubmit(), 100)
                            }
                          }}
                          disabled={isLoading}
                        >
                          <InputOTPGroup>
                            {Array.from({ length: 6 }).map((_, i) => (
                              <InputOTPSlot key={i} index={i} />
                            ))}
                          </InputOTPGroup>
                        </InputOTP>
                      </div>
                    </FormField>
                  )}
                />

                {/* TOTP Error */}
                {error === 'invalid_totp' && (
                  <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                    Incorrect code. Try again.
                  </div>
                )}

                {/* Verify Button */}
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading && <Spinner className="mr-2" />}
                  {isLoading ? 'Verifying...' : 'Verify'}
                </Button>

                {/* Back to Credentials Link */}
                <div className="text-center">
                  <button
                    type="button"
                    onClick={handleBackToCredentials}
                    disabled={isLoading}
                    className="flex items-center justify-center gap-1 text-sm text-primary hover:underline disabled:opacity-50"
                  >
                    <ArrowLeft className="size-4" />
                    Back to sign in
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

// Mock functions - replace with actual API calls
function mockLoginRequest(data: EmailPasswordForm): LoginResponse {
  // Demo credentials that return different user roles
  if (data.email === 'admin@scaloo.test' && data.password === 'password') {
    return {
      success: true,
      user: {
        id: 'admin-1',
        name: 'Admin User',
        email: data.email,
        role: ROLES.admin,
        notificationCount: 0,
      },
      totp_required: true,
    }
  }

  if (data.email === 'super@scaloo.test' && data.password === 'password') {
    return {
      success: true,
      user: {
        id: 'super-1',
        name: 'Super Admin User',
        email: data.email,
        role: ROLES.super_admin,
        notificationCount: 0,
      },
    }
  }

  if (data.email === 'talent@scaloo.test' && data.password === 'password') {
    return {
      success: true,
      user: {
        id: 'talent-1',
        name: 'Ada Okeke',
        email: data.email,
        role: ROLES.talent,
        notificationCount: 2,
      },
    }
  }

  if (data.email === 'pending@scaloo.test' && data.password === 'password') {
    return {
      success: false,
      error: 'account_pending',
    }
  }

  if (data.email === 'suspended@scaloo.test' && data.password === 'password') {
    return {
      success: false,
      error: 'account_suspended',
    }
  }

  return {
    success: false,
    error: 'invalid_credentials',
  }
}

function mockVerifyTotp(code: string): LoginResponse {
  // Accept any 6-digit code for demo purposes
  if (code.length === 6 && /^\d+$/.test(code)) {
    return {
      success: true,
      user: {
        id: 'admin-1',
        name: 'Admin User',
        email: 'admin@scaloo.test',
        role: ROLES.admin,
        notificationCount: 0,
      },
    }
  }

  return {
    success: false,
    error: 'invalid_totp',
  }
}
