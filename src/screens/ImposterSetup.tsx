import { createSignal, For, Show } from 'solid-js'

import { t } from '../lib/i18n'
import {
  HINT_RULES,
  maxImposters,
  moreImpostersFrom,
  suggestedImposters,
  VERSIONS,
} from '../lib/imposter'
import {
  changeImposters,
  imposters,
  present,
  setState,
  setStep,
  startRound,
  state,
  toggleCategory,
} from '../lib/store'
import { CATEGORIES } from '../lib/words'
import { ImposterHelp } from '../ui/HelpSheet'
import { Back, Minus, Plus } from '../ui/icons'
import { Segments } from '../ui/shared'

export function ImposterSetup() {
  const n = () => present().length
  const [help, setHelp] = createSignal(false)
  /** The suggestion if it isn't chosen, or why there can't be more. */
  const note = () => {
    if (imposters() !== suggestedImposters(n())) return t().suggestion(suggestedImposters(n()))
    const from = moreImpostersFrom(n())
    return imposters() === maxImposters(n()) && from !== null ? t().moreFrom(from) : ''
  }

  return (
    <main>
      <div class="topline">
        <button class="link" onClick={() => setStep('players')}>
          <Back /> {t().playing(n())}
        </button>
        <button class="link" onClick={() => setHelp(true)}>
          {t().help}
        </button>
      </div>
      <h1>{t().setup}</h1>

      <Segments
        label={t().version}
        value={state.settings.version}
        options={VERSIONS.map((id) => ({ value: id, label: t()[id] }))}
        onPick={(v) => setState('settings', 'version', v)}
      />
      <p class="hint under">{t().versionHints[state.settings.version]}</p>

      <ul class="rows">
        <li class="row count">
          <span class="grow name">
            <span>
              {t().imposterCount}
              <Show when={note()}>
                <small>{note()}</small>
              </Show>
            </span>
          </span>
          <div class="stepper">
            <button
              class="icon-btn"
              aria-label={t().fewerImposters}
              disabled={imposters() <= 1}
              onClick={() => changeImposters(-1)}
            >
              <Minus />
            </button>
            <output>{imposters()}</output>
            <button
              class="icon-btn"
              aria-label={t().moreImposters}
              disabled={imposters() >= maxImposters(n())}
              onClick={() => changeImposters(1)}
            >
              <Plus />
            </button>
          </div>
        </li>
      </ul>

      <Show when={state.settings.version === 'imposter'}>
        <section class="setting">
          <h2>{t().hints}</h2>
          <Segments
            label={t().hints}
            value={state.settings.hints}
            options={HINT_RULES.map((id) => ({ value: id, label: t().hintRules[id] }))}
            onPick={(v) => setState('settings', 'hints', v)}
          />
          <p class="hint under">{t().hintRuleHints[state.settings.hints]}</p>
        </section>
      </Show>

      <section class="setting">
        <h2>{t().categories}</h2>
        <div class="chips">
          <For each={CATEGORIES}>
            {(id) => (
              <button
                class="chip"
                aria-pressed={state.settings.categories.includes(id)}
                onClick={() => toggleCategory(id)}
              >
                {t().categoryNames[id]}
              </button>
            )}
          </For>
        </div>
        <p class="hint under" role="status">
          {state.settings.categories.length === 1 ? t().oneCategory : ''}
        </p>
        <div class="rows">
          <div class="row">
            <label class="grow check name">
              <input
                type="checkbox"
                checked={state.settings.dirty}
                onChange={(e) => setState('settings', 'dirty', e.currentTarget.checked)}
              />
              <span>
                {t().dirty} <b class="adult">18+</b>
                <small>{t().dirtyHint}</small>
              </span>
            </label>
          </div>
        </div>
      </section>

      <footer class="bar">
        <button class="primary" onClick={startRound}>
          {t().dealCards}
        </button>
      </footer>

      <Show when={help()}>
        <ImposterHelp version={state.settings.version} onClose={() => setHelp(false)} />
      </Show>
    </main>
  )
}
