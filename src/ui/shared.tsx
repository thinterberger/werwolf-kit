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

/** Letters in the longer line if the text is split into two lines as evenly as possible. */
const lettersPerLine = (text: string) =>
  Math.min(
    text.length,
    ...[...text.matchAll(/[\s-]/gu)].map((gap) => {
      const first = text.slice(0, gap.index + 1).trimEnd()
      return Math.max(first.length, text.length - gap.index - 1)
    }),
  )

/** A secret word in large type. Long ones get smaller, instead of being broken apart. */
export const BigWord = (props: { text: string }) => (
  <strong class="big-word" style={{ '--letters': lettersPerLine(props.text) }}>
    {props.text}
  </strong>
)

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

const block = (e: Event) => {
  e.preventDefault()
  e.stopPropagation()
}

let latestTouch: PointerEvent | undefined
window.addEventListener('pointerdown', (e) => (latestTouch = e), true)

/**
 * For a new screen: a quick second tap on the same spot was meant for the screen before,
 * so it must not hit what is there now. Any other tap counts.
 */
export function ignoreDoubleTap() {
  const first = latestTouch
  if (!first) return
  const check = (e: MouseEvent) => {
    const isNear = Math.hypot(e.clientX - first.clientX, e.clientY - first.clientY) < 40
    // Clicks made with a key have no detail.
    if (isNear && e.detail > 0) block(e)
    else stop()
  }
  const stop = () => window.removeEventListener('click', check, true)
  window.addEventListener('click', check, true)
  setTimeout(stop, 700)
}

/**
 * Something may open under the finger that is still holding. Until that finger is gone,
 * its release must not count as a tap on whatever is there now.
 */
export function ignoreRelease() {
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
