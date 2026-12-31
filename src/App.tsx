import { createEffect, Match, Switch } from 'solid-js'

import { lang } from './lib/i18n'
import { state, step } from './lib/store'
import { ImposterRound } from './screens/ImposterRound'
import { ImposterSetup } from './screens/ImposterSetup'
import { Players } from './screens/Players'
import { Roles } from './screens/Roles'
import { WerewolfGame } from './screens/WerewolfGame'
import { ignoreDoubleTap } from './ui/shared'

export function App() {
  createEffect(() => (document.documentElement.lang = lang()))
  const phase = () => state.game?.phase
  const round = () => state.round?.phase
  // Every screen starts at the top.
  createEffect(() => {
    phase()
    round()
    step()
    window.scrollTo(0, 0)
    ignoreDoubleTap()
  })

  return (
    <Switch fallback={state.kind === 'imposter' ? <ImposterSetup /> : <Roles />}>
      <Match when={phase()}>
        <WerewolfGame />
      </Match>
      <Match when={round()}>
        <ImposterRound />
      </Match>
      <Match when={step() === 'players'}>
        <Players />
      </Match>
    </Switch>
  )
}
