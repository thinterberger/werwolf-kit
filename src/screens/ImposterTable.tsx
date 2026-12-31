import { createSignal, For, Show } from 'solid-js'

import { t } from '../lib/i18n'
import { must } from '../lib/must'
import { endRound, lookAtCardAgain, nextRound, setRoundPhase, state } from '../lib/store'
import { ImposterHelp } from '../ui/HelpSheet'
import { createHold, ignoreRelease } from '../ui/shared'
import { Sheet } from '../ui/Sheet'

/** The phone lies in the middle now, so nothing secret may be on this screen. */
export function ImposterTable() {
  const round = must(state.round, 'a running round')
  const starter = must(round.seats[round.starter], 'the player who starts').name
  const count = round.seats.filter((s) => s.imposter).length
  const undercover = round.version === 'undercover'
  const [panel, setPanel] = createSignal<'again' | 'new' | 'help'>()
  const hold = createHold(900, () => {
    ignoreRelease()
    setRoundPhase('who')
  })

  return (
    <main class="table">
      <div class="topline">
        <button class="link" onClick={() => setPanel('help')}>
          {t().help}
        </button>
        <button class="link" onClick={() => setPanel('new')}>
          {t().newRound}
        </button>
      </div>

      <div class="middle">
        <h1 class="who">{t().starts(starter)}</h1>
        <p>{undercover ? t().tableTextUndercover : t().tableText}</p>
        <p class="notice">{undercover ? t().amongUndercover(count) : t().among(count)}</p>
      </div>

      <div class="actions">
        <button class="secondary" onClick={() => setPanel('again')}>
          {t().lookAgain}
        </button>
        <button class="primary holdable" classList={{ holding: hold.holding() }} {...hold.handlers}>
          <span>{t().holdToResolve}</span>
        </button>
      </div>

      <Show when={panel() === 'again'}>
        <Sheet title={t().whoLooks} onClose={() => setPanel()}>
          <p>{t().whoLooksText}</p>
          <div class="chips names">
            <For each={round.seats}>
              {(s, i) => (
                <button class="chip" onClick={() => lookAtCardAgain(i())}>
                  {s.name}
                </button>
              )}
            </For>
          </div>
        </Sheet>
      </Show>
      <Show when={panel() === 'new'}>
        <Sheet title={t().newRound} onClose={() => setPanel()}>
          <p>{t().newRoundText}</p>
          <div class="actions">
            <button class="primary" onClick={nextRound}>
              {t().newWord}
            </button>
            <button class="secondary" onClick={endRound}>
              {t().changeSettings}
            </button>
          </div>
        </Sheet>
      </Show>
      <Show when={panel() === 'help'}>
        <ImposterHelp version={round.version} onClose={() => setPanel()} />
      </Show>
    </main>
  )
}
