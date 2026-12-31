import { createSignal, For, Show } from 'solid-js'

import { t } from '../lib/i18n'
import { IMPOSTER_BEST_MAX, IMPOSTER_BEST_MIN } from '../lib/imposter'
import { BEST_MAX, BEST_MIN, MIN_PLAYERS } from '../lib/rules'
import {
  addPlayers,
  present,
  removePlayer,
  setState,
  setStep,
  state,
  togglePlayer,
} from '../lib/store'
import type { GameKind } from '../lib/types'
import { Close, Plus } from '../ui/icons'
import { LanguageButton, Segments } from '../ui/shared'

export function Players() {
  const [name, setName] = createSignal('')
  const [duplicates, setDuplicates] = createSignal<string[]>([])
  let input!: HTMLInputElement

  const add = (e: Event) => {
    e.preventDefault()
    setDuplicates(addPlayers(name()))
    setName('')
    input.focus()
  }
  const n = () => present().length
  const imposter = () => state.kind === 'imposter'
  const best = () =>
    imposter() ? ([IMPOSTER_BEST_MIN, IMPOSTER_BEST_MAX] as const) : ([BEST_MIN, BEST_MAX] as const)
  // Both games need the same number of players at least.
  const advice = () => {
    if (n() < MIN_PLAYERS) return t().needPlayers(MIN_PLAYERS)
    const [min, max] = best()
    return n() < min || n() > max ? t().outsideRange(min, max) : ''
  }

  return (
    <main>
      <div class="topline">
        <span class="brand">Werwolf Kit</span>
        <LanguageButton />
      </div>
      <Segments<GameKind>
        label={t().game}
        value={state.kind}
        options={[
          { value: 'werewolf', label: t().werewolf },
          { value: 'imposter', label: t().imposter },
        ]}
        onPick={(kind) => setState('kind', kind)}
      />
      <h1 class="after-switch">{t().players}</h1>
      <p class="muted">{imposter() ? t().playersHintImposter : t().playersHint}</p>

      <form class="add" onSubmit={add}>
        <input
          ref={input}
          value={name()}
          onInput={(e) => setName(e.currentTarget.value)}
          placeholder={t().addPlayer}
          aria-label={t().addPlayer}
          autocomplete="off"
          autocapitalize="words"
          enterkeyhint="done"
        />
        <button class="secondary" aria-label={t().add} disabled={!name().trim()}>
          <Plus />
        </button>
      </form>
      <p class="hint" role="status">
        <For each={duplicates()}>{(d) => <span>{t().duplicate(d)} </span>}</For>
      </p>

      <Show when={state.players.length} fallback={<p class="empty">{t().noPlayers}</p>}>
        <ul class="rows">
          <For each={state.players}>
            {(p) => (
              <li class="row" classList={{ off: !p.present }}>
                <label class="grow check">
                  <input type="checkbox" checked={p.present} onChange={() => togglePlayer(p.id)} />
                  <span>{p.name}</span>
                </label>
                <button
                  class="icon-btn quiet"
                  aria-label={t().remove(p.name)}
                  onClick={() => removePlayer(p.id)}
                >
                  <Close />
                </button>
              </li>
            )}
          </For>
        </ul>
      </Show>

      <footer class="bar">
        <p class="hint" role="status">
          <b>{t().playing(n())}</b> <Show when={n() > 0}>{advice()}</Show>
        </p>
        <button class="primary" disabled={n() < MIN_PLAYERS} onClick={() => setStep('setup')}>
          {imposter() ? t().toSetup : t().toRoles}
        </button>
      </footer>
    </main>
  )
}
