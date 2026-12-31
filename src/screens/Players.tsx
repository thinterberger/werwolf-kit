import { createSignal, For, Show } from 'solid-js'

import { t } from '../lib/i18n'
import { BEST_MAX, BEST_MIN, MIN_PLAYERS } from '../lib/rules'
import { addPlayers, present, removePlayer, setStep, state, togglePlayer } from '../lib/store'
import { Close, Plus } from '../ui/icons'
import { LanguageButton } from '../ui/shared'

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

  return (
    <main>
      <div class="topline">
        <span class="brand">Werwolf Kit</span>
        <LanguageButton />
      </div>
      <h1>{t().players}</h1>
      <p class="muted">{t().playersHint}</p>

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
          <b>{t().playing(n())}</b>{' '}
          <Show when={n() > 0}>
            {n() < MIN_PLAYERS
              ? t().needPlayers(MIN_PLAYERS)
              : n() < BEST_MIN || n() > BEST_MAX
                ? t().outsideRange(BEST_MIN, BEST_MAX)
                : ''}
          </Show>
        </p>
        <button class="primary" disabled={n() < MIN_PLAYERS} onClick={() => setStep('roles')}>
          {t().toRoles}
        </button>
      </footer>
    </main>
  )
}
