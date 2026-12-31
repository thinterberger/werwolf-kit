import { createSignal, type JSX, Show } from 'solid-js'

import { t } from '../lib/i18n'
import { createHold } from './shared'
import { Sheet } from './Sheet'

/** Asks for the phone to be passed to one player, who holds the card to see what is on it. */
export function PassCard(props: {
  name: string
  /** Whose turn it is, counted from 1. */
  position: number
  total: number
  /** One player looks once more, instead of everyone in turn. */
  again: boolean
  holdHint: string
  /** What it means to stop dealing. */
  stopText: string
  onDone: () => void
  onCancel: () => void
  onStop: () => void
  /** The secret. It is only in the page while the card is held. */
  children: JSX.Element
  /** Shown below the card, for everyone to see. */
  below?: JSX.Element
}) {
  const [seen, setSeen] = createSignal(false)
  const [stopping, setStopping] = createSignal(false)
  // A short tap neither shows the card nor counts as having seen it.
  const [open, setOpen] = createSignal(false)
  const hold = createHold(200, () => {
    setOpen(true)
    setSeen(true)
  })
  const visible = () => open() && hold.holding()

  return (
    <main class="reveal">
      <div class="topline">
        <span class="muted">
          {props.again ? t().again : t().progress(props.position, props.total)}
        </span>
        <Show
          when={props.again}
          fallback={
            <button class="link" onClick={() => setStopping(true)}>
              {t().stopDeal}
            </button>
          }
        >
          <button class="link" onClick={() => props.onCancel()}>
            {t().cancel}
          </button>
        </Show>
      </div>
      <p class="pass">{t().passTo}</p>
      <h1 class="who">{props.name}</h1>

      <div
        class="card"
        classList={{ open: visible() }}
        role="button"
        tabindex="0"
        {...hold.handlers}
        onPointerDown={(e) => {
          setOpen(false)
          hold.handlers.onPointerDown(e)
        }}
        onKeyDown={(e) => {
          if (!e.repeat) setOpen(false)
          hold.handlers.onKeyDown(e)
        }}
      >
        <Show
          when={visible()}
          fallback={
            <div class="face">
              <svg class="moon" viewBox="0 0 64 64" aria-hidden="true">
                <path d="M42 6a27 27 0 1 0 16 38A22 22 0 0 1 42 6z" />
              </svg>
              <p class="muted">{t().onlyYou(props.name)}</p>
            </div>
          }
        >
          <div class="face" aria-live="assertive">
            {props.children}
          </div>
        </Show>
        <span class="hold">{visible() ? t().releaseHint : props.holdHint}</span>
      </div>

      {props.below}

      <footer class="bar">
        <button class="primary" disabled={!seen()} onClick={() => props.onDone()}>
          {props.again || props.position === props.total ? t().finish : t().nextPlayer}
        </button>
      </footer>

      <Show when={stopping()}>
        <Sheet title={t().stopDealAsk} onClose={() => setStopping(false)}>
          <p>{props.stopText}</p>
          <div class="actions">
            <button class="secondary" onClick={() => setStopping(false)}>
              {t().keepDealing}
            </button>
            <button class="primary" onClick={() => props.onStop()}>
              {t().stopDeal}
            </button>
          </div>
        </Sheet>
      </Show>
    </main>
  )
}
