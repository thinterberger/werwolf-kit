import { createEffect, Match, Switch } from 'solid-js'

import { lang } from './lib/i18n'
import { state, step } from './lib/store'
import { Handover } from './screens/Handover'
import { Overview } from './screens/Overview'
import { Players } from './screens/Players'
import { Reveal } from './screens/Reveal'
import { Roles } from './screens/Roles'

export function App() {
  createEffect(() => (document.documentElement.lang = lang()))
  const phase = () => state.game?.phase
  // Every screen starts at the top.
  createEffect(() => {
    phase()
    step()
    window.scrollTo(0, 0)
  })

  return (
    <Switch fallback={step() === 'players' ? <Players /> : <Roles />}>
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
