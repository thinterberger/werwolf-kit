import type { JSX } from 'solid-js'

const Icon = (props: { children: JSX.Element }) => (
  <svg
    viewBox="0 0 24 24"
    width="24"
    height="24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    {props.children}
  </svg>
)

export const Close = () => (
  <Icon>
    <path d="M6 6l12 12M18 6L6 18" />
  </Icon>
)
export const Back = () => (
  <Icon>
    <path d="M15 5l-7 7 7 7" />
  </Icon>
)
export const Plus = () => (
  <Icon>
    <path d="M12 5v14M5 12h14" />
  </Icon>
)
export const Minus = () => (
  <Icon>
    <path d="M5 12h14" />
  </Icon>
)
export const Skull = () => (
  <Icon>
    <path d="M12 3a8 8 0 0 0-5 14.2V20h10v-2.8A8 8 0 0 0 12 3z" />
    <path d="M10.500 20v-2M13.500 20v-2M9 11.500v.01M15 11.500v.01" />
  </Icon>
)
