import { Match, Switch } from 'solid-js'

import { state } from '../lib/store'
import { ImposterDeal } from './ImposterDeal'
import { ImposterResult } from './ImposterResult'
import { ImposterTable } from './ImposterTable'

/** A running round, from the first card to the result. */
export function ImposterRound() {
  const phase = () => state.round?.phase
  return (
    <Switch>
      <Match when={phase() === 'deal' || phase() === 'again'}>
        <ImposterDeal />
      </Match>
      <Match when={phase() === 'table'}>
        <ImposterTable />
      </Match>
      <Match when={phase() === 'who' || phase() === 'word'}>
        <ImposterResult />
      </Match>
    </Switch>
  )
}
