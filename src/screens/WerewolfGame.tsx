import { Match, Switch } from 'solid-js'

import { state } from '../lib/store'
import { Handover } from './Handover'
import { Overview } from './Overview'
import { Reveal } from './Reveal'

/** A running game, from the first role to the overview. */
export function WerewolfGame() {
  const phase = () => state.game?.phase
  return (
    <Switch>
      <Match when={phase() === 'deal' || phase() === 'again'}>
        <Reveal />
      </Match>
      <Match when={phase() === 'handover'}>
        <Handover />
      </Match>
      <Match when={phase() === 'overview'}>
        <Overview />
      </Match>
    </Switch>
  )
}
