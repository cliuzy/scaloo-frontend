import { useEffect, useState } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useForm } from '@tanstack/react-form'
import { z } from 'zod'
import { ArrowLeft, Check, ChevronDown, ChevronRight, Copy } from 'lucide-react'

import { ROUTES } from '#/constants/ROUTES'
import { Button } from '#/components/ui/button'
import { Card, CardContent } from '#/components/ui/card'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '#/components/ui/collapsible'
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '#/components/ui/input-otp'
import { Skeleton } from '#/components/ui/skeleton'

export const Route = createFileRoute('/onboarding/totp')({
  component: TotpSetupPage,
})

const VALID_DEMO_CODES = new Set(['123456', '000000'])
const QR_LOAD_MS = 900
const SECRET_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
const otpCodeSchema = z
  .string()
  .length(6)
  .regex(/^\d{6}$/)

function generateMockSecret(): string {
  let secret = ''
  for (let i = 0; i < 16; i++) {
    secret += SECRET_ALPHABET.charAt(
      Math.floor(Math.random() * SECRET_ALPHABET.length),
    )
  }
  return secret
}

function formatSecret(secret: string): string {
  return secret.match(/.{1,4}/g)?.join(' ') ?? secret
}

// Renders a QR-shaped SVG placeholder seeded by the secret. Real otpauth://
// payload + qrcode generation belongs on the backend response. Fill values
// stay literal because a scannable QR requires the actual contrast pair.
function MockQrCode({ value }: { value: string }) {
  let hash = 0
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 31 + value.charCodeAt(i)) | 0
  }
  const cells: Array<{ x: number; y: number }> = []
  for (let y = 0; y < 25; y++) {
    for (let x = 0; x < 25; x++) {
      const inTopLeft = x < 7 && y < 7
      const inTopRight = x >= 18 && y < 7
      const inBottomLeft = x < 7 && y >= 18
      let filled = false
      if (inTopLeft || inTopRight || inBottomLeft) {
        const ox = inTopRight ? 18 : 0
        const oy = inBottomLeft ? 18 : 0
        const lx = x - ox
        const ly = y - oy
        const onEdge = lx === 0 || lx === 6 || ly === 0 || ly === 6
        const innerSquare = lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4
        filled = onEdge || innerSquare
      } else {
        const v = (hash + x * 7919 + y * 6151) & 0xffff
        filled = v % 3 < 2
      }
      if (filled) cells.push({ x, y })
    }
  }
  return (
    <svg
      viewBox="0 0 25 25"
      className="size-[200px]"
      role="img"
      aria-label="Authenticator setup QR code"
      shapeRendering="crispEdges"
    >
      <rect width="25" height="25" fill="white" />
      {cells.map((c) => (
        <rect
          key={`${c.x}-${c.y}`}
          x={c.x}
          y={c.y}
          width="1"
          height="1"
          fill="black"
        />
      ))}
    </svg>
  )
}

function StepEyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="label-sm m-0 text-muted-foreground uppercase tracking-wide">
      {children}
    </p>
  )
}

function ScanStep({
  qrLoading,
  secret,
  onNext,
}: {
  qrLoading: boolean
  secret: string
  onNext: () => void
}) {
  const [showSecret, setShowSecret] = useState(false)
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    if (!secret) return
    try {
      await navigator.clipboard.writeText(secret)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard API may be blocked (e.g. non-secure context); silent no-op.
    }
  }

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex flex-col items-center gap-3 text-center">
        <StepEyebrow>Step 1 of 2 — Scan QR code</StepEyebrow>
        <h1 className="heading-xl m-0">Set up your authenticator</h1>
        <p className="body-md m-0 text-muted-foreground">
          Scan this QR code with your authenticator app. Works with Google
          Authenticator, Authy, and any TOTP-compatible app.
        </p>
      </div>

      <div className="flex size-[216px] items-center justify-center rounded-lg border border-border bg-background p-2">
        {qrLoading ? (
          <Skeleton className="size-[200px] rounded-md" />
        ) : (
          <MockQrCode value={secret} />
        )}
      </div>

      <Collapsible
        open={showSecret}
        onOpenChange={setShowSecret}
        className="w-full"
      >
        <CollapsibleTrigger asChild>
          <button
            type="button"
            className="flex w-full items-center justify-center gap-1.5 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            {showSecret ? (
              <ChevronDown aria-hidden className="size-3.5" />
            ) : (
              <ChevronRight aria-hidden className="size-3.5" />
            )}
            Can&apos;t scan the QR code?
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent className="mt-3">
          <div className="flex items-center gap-2 rounded-md border border-border bg-(--surface-muted) px-3 py-2">
            <code className="flex-1 font-mono text-[13px] tracking-wider break-all select-all">
              {qrLoading ? '••••' : formatSecret(secret)}
            </code>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={handleCopy}
              disabled={qrLoading || !secret}
              aria-label={copied ? 'Copied' : 'Copy secret'}
            >
              {copied ? (
                <Check
                  aria-hidden
                  className="size-4 text-(--status-active-text)"
                />
              ) : (
                <Copy aria-hidden className="size-4" />
              )}
            </Button>
          </div>
        </CollapsibleContent>
      </Collapsible>

      <Button
        type="button"
        size="lg"
        className="w-full"
        onClick={onNext}
        disabled={qrLoading}
      >
        Next: Enter verification code
      </Button>
    </div>
  )
}

function VerifyStep({
  onSuccess,
  onBack,
}: {
  onSuccess: () => void
  onBack: () => void
}) {
  const [serverError, setServerError] = useState<string | null>(null)

  const form = useForm({
    defaultValues: { code: '' },
    onSubmit: async ({ value }) => {
      setServerError(null)
      // Simulate verification latency until the real /totp/verify endpoint exists.
      await new Promise((resolve) => window.setTimeout(resolve, 400))
      if (VALID_DEMO_CODES.has(value.code)) {
        onSuccess()
      } else {
        setServerError(
          "That code is incorrect. Make sure your app's time is synced and try again.",
        )
      }
    },
  })

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex flex-col items-center gap-3 text-center">
        <StepEyebrow>Step 2 of 2 — Verify</StepEyebrow>
        <h1 className="heading-xl m-0">Confirm your authenticator</h1>
        <p className="body-md m-0 text-muted-foreground">
          Enter the 6-digit code your authenticator app is showing now.
        </p>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault()
          event.stopPropagation()
          void form.handleSubmit()
        }}
        className="flex w-full flex-col items-center gap-3"
      >
        <form.Field name="code" validators={{ onChange: otpCodeSchema }}>
          {(field) => (
            <InputOTP
              maxLength={6}
              value={field.state.value}
              onChange={(next) => {
                field.handleChange(next)
                if (serverError) setServerError(null)
              }}
              inputMode="numeric"
              pattern="\d*"
              autoFocus
              aria-invalid={Boolean(serverError)}
              aria-describedby={serverError ? 'totp-error' : undefined}
              containerClassName="gap-2"
            >
              <InputOTPGroup className="gap-2">
                {Array.from({ length: 6 }).map((_, index) => (
                  <InputOTPSlot
                    key={index}
                    index={index}
                    className="size-12 rounded-md border-l text-lg"
                  />
                ))}
              </InputOTPGroup>
            </InputOTP>
          )}
        </form.Field>

        {serverError && (
          <p
            id="totp-error"
            role="alert"
            className="body-sm m-0 text-destructive"
          >
            {serverError}
          </p>
        )}

        <form.Subscribe
          selector={(state) => ({
            canSubmit: state.canSubmit,
            isSubmitting: state.isSubmitting,
          })}
        >
          {({ canSubmit, isSubmitting }) => (
            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={!canSubmit || isSubmitting}
            >
              {isSubmitting ? 'Verifying…' : 'Activate 2FA'}
            </Button>
          )}
        </form.Subscribe>
      </form>

      <form.Subscribe selector={(state) => state.isSubmitting}>
        {(isSubmitting) => (
          <button
            type="button"
            onClick={onBack}
            disabled={isSubmitting}
            className="flex items-center gap-1.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
          >
            <ArrowLeft aria-hidden className="size-3.5" />
            Back
          </button>
        )}
      </form.Subscribe>
    </div>
  )
}

function TotpSetupPage() {
  const [step, setStep] = useState<1 | 2>(1)
  const [qrLoading, setQrLoading] = useState(true)
  const [secret, setSecret] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setSecret(generateMockSecret())
      setQrLoading(false)
    }, QR_LOAD_MS)
    return () => window.clearTimeout(timeout)
  }, [])

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <Card className="w-full max-w-[640px] rounded-lg">
        <CardContent className="p-6">
          {step === 1 ? (
            <ScanStep
              qrLoading={qrLoading}
              secret={secret}
              onNext={() => setStep(2)}
            />
          ) : (
            <VerifyStep
              onSuccess={() =>
                navigate({ to: ROUTES.dashboard, replace: true })
              }
              onBack={() => setStep(1)}
            />
          )}
        </CardContent>
      </Card>
    </div>
  )
}
