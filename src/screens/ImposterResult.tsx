import { onMount, Show } from 'solid-js'

import { lang, t, tr } from '../lib/i18n'
import { wordsOf } from '../lib/imposter'
import { must } from '../lib/must'
import { endRound, nextRound, setRoundPhase, state } from '../lib/store'
import { BigWord } from '../ui/shared'

/** First only who it was, so a caught imposter can still guess. The word comes with the next tap. */
export function ImposterResult() {
  const round = must(state.round, 'a running round')
  const caught = round.seats.filter((s) => s.imposter).map((s) => s.name)
  const names = new Intl.ListFormat(lang() === 'de' ? 'de' : 'en-GB').format(caught)
  const undercover = round.version === 'undercover'
  let title!: HTMLHeadingElement
  onMount(() => title.focus())
  const showWord = () => {
    setRoundPhase('word')
    title.focus()
  }

  return (
    <main class="result">
      <div class="middle">
        <p class="muted">{t().itWas(caught.length)}</p>
        <h1 class="who" ref={title} tabindex="-1">
          {names}
        </h1>

        <div class="words" aria-live="polite">
          <Show
            when={state.round?.phase === 'word' && wordsOf(round)}
            fallback={
              <>
                <p>
                  {undercover
                    ? t().lastGuessUndercover(caught.length)
                    : t().lastGuess(caught.length)}
                </p>
                <button class="primary" onClick={showWord}>
                  {undercover ? t().showWords : t().showWord}
                </button>
              </>
            }
          >
            {(words) => (
              <>
                <p class="muted">{undercover ? t().othersWord : t().theWord}</p>
                <BigWord text={tr(words().group)} />
                <Show when={words().imposters}>
                  {(word) => (
                    <>
                      <p class="muted">{t().imposterWord(names, caught.length)}</p>
                      <BigWord text={tr(word())} />
                    </>
                  )}
                </Show>
              </>
            )}
          </Show>
        </div>
      </div>

      <Show when={state.round?.phase === 'word'}>
        <footer class="actions">
          <button class="primary" onClick={nextRound}>
            {t().nextRound}
          </button>
          <button class="secondary" onClick={endRound}>
            {t().changeSettings}
          </button>
        </footer>
      </Show>
    </main>
  )
}
