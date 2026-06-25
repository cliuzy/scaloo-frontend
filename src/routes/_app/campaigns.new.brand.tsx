import { Outlet, createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_app/campaigns/new/brand')({
  component: BrandStepLayout,
})

function BrandStepLayout() {
  return <Outlet />
}
