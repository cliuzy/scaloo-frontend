import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_app/humans')({
  component: HumansPage,
})

function HumansPage() {
  return <div>Hello</div>
}
