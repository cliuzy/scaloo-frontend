import { Outlet, createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_app/brands')({
  component: BrandsLayout,
})

function BrandsLayout() {
  return <Outlet />
}
