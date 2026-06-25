import { X } from 'lucide-react'

import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'

export interface TagInputProps {
  tags: string[]
  value: string
  placeholder?: string
  onValueChange: (value: string) => void
  onRemove: (tag: string) => void
  onSubmit: () => void
}

export default function TagInput({
  tags,
  value,
  placeholder,
  onValueChange,
  onRemove,
  onSubmit,
}: TagInputProps) {
  return (
    <div className="flex min-h-9 flex-wrap items-center gap-1.5 rounded-md border border-input bg-background px-2 py-1.5">
      {tags.map((tag) => (
        <span
          key={tag}
          className="inline-flex items-center gap-1 rounded-full border border-[var(--status-approved-border)] bg-[var(--status-approved-bg)] px-2 py-0.5 text-xs font-medium text-[var(--status-approved-text)]"
        >
          {tag}
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label={`Remove ${tag}`}
            className="size-4 text-muted-foreground hover:text-destructive"
            onClick={() => onRemove(tag)}
          >
            <X aria-hidden="true" className="size-3" />
          </Button>
        </span>
      ))}
      <Input
        value={value}
        placeholder={placeholder}
        className="h-6 min-w-28 flex-1 border-0 px-1 py-0 shadow-none focus-visible:ring-0"
        onChange={(event) => onValueChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            onSubmit()
          }
        }}
      />
    </div>
  )
}
