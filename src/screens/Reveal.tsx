import { Show } from 'solid-js'

import { t, tr } from '../lib/i18n'
import { must } from '../lib/must'
import { endGame, hideRoles, nextReveal, roleById, state } from '../lib/store'
import { PassCard } from '../ui/PassCard'
import { RoleList, showsCounts, TeamTag } from '../ui/shared'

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

  return (
    <PassCard
      name={seat.name}
      position={index + 1}
      total={game.seats.length}
      again={game.phase === 'again'}
      holdHint={t().holdHint}
      stopText={t().stopDealText}
      onDone={nextReveal}
      onCancel={hideRoles}
      onStop={() => endGame('setup')}
      below={
        <Show when={state.visibility !== 'hidden'}>
          <section class="public">
            <h2>{t().rolesInPlay}</h2>
            <RoleList counts={game.dealt} withCounts={showsCounts()} />
          </section>
        </Show>
      }
    >
      <span class="emoji big" aria-hidden="true">
        {role.icon}
      </span>
      <p class="muted">{t().youAre}</p>
      <strong>{tr(role.name)}</strong>
      <TeamTag id={role.team} />
      <p>{tr(role.text)}</p>
    </PassCard>
  )
}
