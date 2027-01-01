import type { ReactNode } from 'react'

const P: Record<string, ReactNode> = {
  home: <path d="M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1z" />,
  learn: <path d="M12 7c-2-1.6-4.7-2-8-2v13c3.300 0 6 .4 8 2 2-1.600 4.700-2 8-2V5c-3.300 0-6 .4-8 2zm0 0v13" />,
  explore: <path d="M4 4h9v9H4zM16.500 4H20v9h-3.500zM4 16.500h9V20H4zM16.500 16.500H20V20h-3.500z" />,
  practice: <path d="M5 19l1-4L16 5l3 3L9 18zM14 7l3 3" />,
  gear: <path d="M5 7h7M16 7h3M5 12h3M12 12h7M5 17h9M18 17h1M14 5v4M10 10v4M16 15v4" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  back: <path d="M14.500 5.500 8 12l6.500 6.500" />,
  next: <path d="M9.500 5.500 16 12l-6.500 6.500" />,
  check: <path d="M5 12.500l4.500 4.500L19 7.500" />,
  bulb: <path d="M9 17h6M10 20h4M8.500 14.200a5.500 5.500 0 1 1 7 0c-.6.5-.9 1.200-.9 1.800H9.400c0-.6-.3-1.300-.9-1.800z" />,
  tutor: <path d="M4 6h16v10h-9l-4 4v-4H4zM8.500 10h7M8.500 13h4" />,
  redo: <path d="M18.500 12a6.500 6.500 0 1 1-2-4.700M17 4v4h-4" />,
  minus: <path d="M6 12h12" />,
  plus: <path d="M6 12h12M12 6v12" />,
  del: <path d="M9 6h11v12H9l-5-6zM12 9.500l5 5M17 9.500l-5 5" />,
  left: <path d="M15 6l-6 6 6 6" />,
  right: <path d="M9 6l6 6-6 6" />,
  dice: <path d="M5 5h14v14H5zM9 9h.01M15 9h.01M9 15h.01M15 15h.01M12 12h.01" />,
  hand: <path d="M8 12V6.500a1.500 1.500 0 0 1 3 0V11m0-1.500a1.500 1.500 0 0 1 3 0V11m0-.500a1.500 1.500 0 0 1 3 0V12m0-.500a1.300 1.300 0 0 1 2.600 0V15c0 3.300-2.300 5.500-5.300 5.500-2.600 0-3.800-1-5.300-3.300L5.300 13.700a1.400 1.400 0 0 1 2.200-1.700l1 1.200" />,
}

export function Icon({ name, size = 22 }: { name: keyof typeof P | string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {P[name]}
    </svg>
  )
}
