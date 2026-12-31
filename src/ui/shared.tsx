import { createSignal, For, type JSX, onCleanup, Show } from 'solid-js'

import { lang, t, tr } from '../lib/i18n'
import { allRoles, setState, state, teamById } from '../lib/store'
import type { Counts } from '../lib/types'

export const TeamTag = (props: { id: string; children?: JSX.Element }) => (
  <span class="team" style={{ '--team': teamById(props.id).color }}>
    {tr(teamById(props.id).name)}
    {props.children}
  </span>
)

export const LanguageButton = () => (
  <button
    class="link"
    lang={lang() === 'de' ? 'en' : 'de'}
    aria-label={t().switchLanguage}
    onClick={() => setState('lang', lang() === 'de' ? 'en' : 'de')}
  >
    {t().language}
  </button>
)

/** The public list of roles. It never tells who has which. */
export const RoleList = (props: { counts: Counts; withCounts: boolean }) => (
  <ul class="role-list">
    <For each={allRoles().filter((r) => (props.counts[r.id] ?? 0) > 0)}>
      {(r) => (
        <li>
          <span class="emoji" aria-hidden="true">
            {r.icon}
          </span>
          <span>{tr(r.name)}</span>
          <Show when={props.withCounts}>
            <b>{props.counts[r.id]}</b>
          </Show>
        </li>
      )}
    </For>
  </ul>
)

/** One choice out of a few, as a row of buttons. */
export function Segments<T extends string>(props: {
  label: string
  /** null if none of them applies. */
  value: T | null
  options: { value: T; label: string }[]
  onPick: (value: T) => void
}) {
  return (
    <div class="segments" role="group" aria-label={props.label}>
      <For each={props.options}>
        {(o) => (
          <button aria-pressed={props.value === o.value} onClick={() => props.onPick(o.value)}>
            {o.label}
          </button>
        )}
      </For>
    </div>
  )
}

const isKey = (e: KeyboardEvent) => e.key === ' ' || e.key === 'Enter'

/**
 * Press-and-hold for pointer and keyboard.
 * `onHeld` fires after `ms`; `holding` is true from the first touch until release.
 */
export function createHold(ms: number, onHeld: () => void) {
  const [holding, setHolding] = createSignal(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  const start = () => {
    if (holding()) return
    setHolding(true)
    timer = setTimeout(onHeld, ms)
  }
  const stop = () => {
    clearTimeout(timer)
    setHolding(false)
  }

  // Never leave something open when the app goes to the background.
  document.addEventListener('visibilitychange', stop)
  window.addEventListener('blur', stop)
  onCleanup(() => {
    stop()
    document.removeEventListener('visibilitychange', stop)
    window.removeEventListener('blur', stop)
  })

  const handlers = {
    onPointerDown: (e: PointerEvent & { currentTarget: HTMLElement }) => {
      if (e.button !== 0) return
      e.currentTarget.setPointerCapture(e.pointerId)
      start()
    },
    onPointerUp: stop,
    onPointerCancel: stop,
    onLostPointerCapture: stop,
    onContextMenu: (e: Event) => e.preventDefault(),
    onKeyDown: (e: KeyboardEvent) => {
      if (!isKey(e)) return
      e.preventDefault()
      if (!e.repeat) start()
    },
    onKeyUp: (e: KeyboardEvent) => {
      if (isKey(e)) stop()
    },
    onBlur: stop,
  }
  return { holding, handlers }
}

/**
 * Something may open under the finger that is still holding. Until that finger is gone,
 * its release must not count as a tap on whatever is there now.
 */
export function ignoreRelease() {
  const block = (e: Event) => {
    e.preventDefault()
    e.stopPropagation()
  }
  const ends = ['pointerup', 'pointercancel', 'touchend', 'keyup'] as const
  const stop = () => {
    window.removeEventListener('click', block, true)
    window.removeEventListener('pointerdown', stop, true)
    for (const type of ends) window.removeEventListener(type, released, true)
  }
  // The click follows shortly after the release.
  const released = () => setTimeout(stop, 350)
  window.addEventListener('click', block, true)
  // A new touch is always meant.
  window.addEventListener('pointerdown', stop, true)
  for (const type of ends) window.addEventListener(type, released, true)
}

export const showsCounts = () => state.visibility !== 'names'
