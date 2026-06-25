import { createElement, useCallback, useEffect, useState } from 'react'

import ActionPill from '#/components/shared/action-pill'

export interface ActionPillState {
  label: string
  variant?: 'success' | 'pending' | 'info'
  dismissible?: boolean
}

export function useActionPill() {
  const [pill, setPill] = useState<ActionPillState | null>(null)

  const dismissPill = useCallback(() => {
    setPill(null)
  }, [])

  const showPill = useCallback((nextPill: ActionPillState) => {
    setPill(nextPill)
  }, [])

  useEffect(() => {
    if (!pill) {
      return
    }

    const timeoutId = window.setTimeout(() => {
      setPill(null)
    }, 3000)

    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [pill])

  function PillSlot() {
    if (!pill) {
      return null
    }

    return createElement(ActionPill, { ...pill, onDismiss: dismissPill })
  }

  return {
    showPill,
    dismissPill,
    PillSlot,
  }
}
