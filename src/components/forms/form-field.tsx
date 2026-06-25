import { Label } from '#/components/ui/label'

export interface FormFieldProps {
  label: string
  htmlFor?: string
  helper?: string
  error?: string
  required?: boolean
  children: React.ReactNode
}

export default function FormField({
  label,
  htmlFor,
  helper,
  error,
  required,
  children,
}: FormFieldProps) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor}>
        {label}
        {required && (
          <span aria-hidden className="text-destructive">
            {' '}
            *
          </span>
        )}
      </Label>
      {children}
      {error ? (
        <p className="m-0 text-xs text-destructive">{error}</p>
      ) : helper ? (
        <p className="body-sm m-0">{helper}</p>
      ) : null}
    </div>
  )
}
