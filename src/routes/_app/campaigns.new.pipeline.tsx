import { Outlet, createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_app/campaigns/new/pipeline')({
  component: PipelineStepLayout,
})

function PipelineStepLayout() {
  return <Outlet />
}
