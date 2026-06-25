import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_app/_platform/platform-settings')({
  component: PlatformSettingsPage,
})

function PlatformSettingsPage() {
  return <div>Hello</div>
}
