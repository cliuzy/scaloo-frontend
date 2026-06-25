import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_app/_platform/users')({
  component: UsersPage,
})

function UsersPage() {
  return <div>Hello</div>
}
