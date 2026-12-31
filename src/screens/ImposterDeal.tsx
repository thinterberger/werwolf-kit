import { Show } from 'solid-js'

import { t, tr } from '../lib/i18n'
import { cardOf } from '../lib/imposter'
import { must } from '../lib/must'
import { endRound, nextCard, setRoundPhase, state } from '../lib/store'
import type { Round } from '../lib/types'
import { PassCard } from '../ui/PassCard'
import { BigWord } from '../ui/shared'

export function ImposterDeal() {
  // A fresh card per player, so nothing carries over from the one before.
  return (
    <Show when={state.round && `${state.round.phase}-${state.round.current}`} keyed>
      <Card />
    </Show>
  )
}

function Card() {
  const round = must(state.round, 'a running round')
  const index = round.current
  const seat = must(round.seats[index], 'the current player')

  return (
    <PassCard
      name={seat.name}
      position={index + 1}
      total={round.seats.length}
      again={round.phase === 'again'}
      holdHint={t().holdCard}
      stopText={t().stopCardsText}
      onDone={nextCard}
      onCancel={() => setRoundPhase('table')}
      onStop={endRound}
    >
      <Secret round={round} index={index} />
    </PassCard>
  )
}

/** Every card has the same lines in the same places, so a glance from the side tells nothing. */
function Secret(props: { round: Round; index: number }) {
  const lines = () => {
    const card = cardOf(props.round, props.index)
    if ('word' in card)
      return {
        label: t().yourWord,
        main: tr(card.word),
        text: props.round.version === 'undercover' ? t().undercoverCard : t().wordCard,
      }
    return {
      label: t().youAre,
      main: t().imposter,
      text: card.hint === null ? t().noHintCard : t().hintCard(tr(card.hint)),
    }
  }
  return (
    <div class="secret">
      <p class="muted">{lines().label}</p>
      <div class="main">
        <BigWord text={lines().main} />
      </div>
      <p class="tip">
        <span>{lines().text}</span>
        {/* Invisible, so that every text takes up the same room. */}
        <Show when={props.round.version === 'imposter'}>
          <span aria-hidden="true">{t().wordCard}</span>
          <span aria-hidden="true">{t().noHintCard}</span>
        </Show>
      </p>
      <p class="starts">
        <Show when={props.index === props.round.starter}>
          <span>{t().youStart}</span>
        </Show>
      </p>
    </div>
  )
}
