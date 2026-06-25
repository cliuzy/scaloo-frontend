import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_app/payment')({
  component: PaymentPage,
})

function PaymentPage() {
  return <div>Hello</div>
}
