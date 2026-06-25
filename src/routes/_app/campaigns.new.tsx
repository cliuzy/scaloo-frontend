import { Outlet, createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_app/campaigns/new')({
  component: NewCampaignLayout,
})

function NewCampaignLayout() {
  return <Outlet />
}
