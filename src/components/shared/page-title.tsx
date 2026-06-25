import { useEffect } from 'react'

export interface PageTitleProps {
  title: string
}

export default function PageTitle({ title }: PageTitleProps) {
  useEffect(() => {
    document.title = `${title} | Scaloo`
  }, [title])

  return null
}
