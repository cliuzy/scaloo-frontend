'use client'

import { Toaster as SonnerPrimitive } from 'sonner'

import type { ComponentProps } from 'react'

export type ToasterProps = ComponentProps<typeof SonnerPrimitive>

function Toaster(props: ToasterProps) {
  return (
    <SonnerPrimitive
      position="bottom-right"
      richColors
      closeButton
      toastOptions={{
        classNames: {
          toast: 'group rounded-md border bg-popover text-popover-foreground',
          error: 'border-l-4 border-l-destructive',
          warning: 'border-l-4 border-l-(--status-pending-text)',
          info: 'border-l-4 border-l-primary',
        },
        style: {
          width: 360,
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
