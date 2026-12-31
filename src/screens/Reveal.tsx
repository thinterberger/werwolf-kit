import { createSignal, Show } from 'solid-js'

import { t, tr } from '../lib/i18n'
import { must } from '../lib/must'
import { endGame, hideRoles, nextReveal, roleById, state } from '../lib/store'
import { createHold, RoleList, showsCounts, TeamTag } from '../ui/shared'
import { Sheet } from '../ui/Sheet'

export function Reveal() {
  // A fresh card per player, so nothing carries over from the one before.
  return (
    <Show when={state.game && `${state.game.phase}-${state.game.current}`} keyed>
      <Card />
    </Show>
  )
}

function Card() {
  const game = must(state.game, 'a running game')
  const index = game.current
  const seat = must(game.seats[index], 'the current player')
  const role = roleById(seat.role)
  const isAgain = game.phase === 'again'
  const isLast = isAgain || index === game.seats.length - 1

  const [seen, setSeen] = createSignal(false)
  const [stopping, setStopping] = createSignal(false)
  // A short tap neither shows the role nor counts as having seen it.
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
          {isAgain ? t().again : t().progress(index + 1, game.seats.length)}
        </span>
        <Show
          when={isAgain}
          fallback={
            <button class="link" onClick={() => setStopping(true)}>
              {t().stopDeal}
            </button>
          }
        >
          <button class="link" onClick={hideRoles}>
            {t().cancel}
          </button>
        </Show>
      </div>
      <p class="pass">{t().passTo}</p>
      <h1 class="who">{seat.name}</h1>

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
              <p class="muted">{t().onlyYou(seat.name)}</p>
            </div>
          }
        >
          <div class="face" aria-live="assertive">
            <span class="emoji big" aria-hidden="true">
              {role.icon}
            </span>
            <p class="muted">{t().youAre}</p>
            <strong>{tr(role.name)}</strong>
            <TeamTag id={role.team} />
            <p>{tr(role.text)}</p>
          </div>
        </Show>
        <span class="hold">{visible() ? t().releaseHint : t().holdHint}</span>
      </div>

      <Show when={state.visibility !== 'hidden'}>
        <section class="public">
          <h2>{t().rolesInPlay}</h2>
          <RoleList counts={game.dealt} withCounts={showsCounts()} />
        </section>
      </Show>

      <footer class="bar">
        <button class="primary" disabled={!seen()} onClick={nextReveal}>
          {isLast ? t().finish : t().nextPlayer}
        </button>
      </footer>

      <Show when={stopping()}>
        <Sheet title={t().stopDealAsk} onClose={() => setStopping(false)}>
          <p>{t().stopDealText}</p>
          <div class="actions">
            <button class="secondary" onClick={() => setStopping(false)}>
              {t().keepDealing}
            </button>
            <button class="primary" onClick={() => endGame('roles')}>
              {t().stopDeal}
            </button>
          </div>
        </Sheet>
      </Show>
    </main>
  )
}
