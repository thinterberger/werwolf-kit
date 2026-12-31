import { createSignal, Show } from 'solid-js'

import { t } from '../lib/i18n'
import { openOverview } from '../lib/store'
import { createHold, ignoreRelease } from '../ui/shared'
import { Sheet } from '../ui/Sheet'

export function Handover() {
  const [asking, setAsking] = createSignal(false)
  const hold = createHold(900, () => {
    ignoreRelease()
    setAsking(true)
  })

  return (
    <main class="handover">
      <svg class="moon" viewBox="0 0 64 64" aria-hidden="true">
        <path d="M42 6a27 27 0 1 0 16 38A22 22 0 0 1 42 6z" />
      </svg>
      <h1>{t().handover}</h1>
      <p class="muted">{t().handoverText}</p>
      <button class="primary holdable" classList={{ holding: hold.holding() }} {...hold.handlers}>
        <span>{t().holdToOpen}</span>
      </button>

      <Show when={asking()}>
        <Sheet title={t().areYouGm} onClose={() => setAsking(false)}>
          <p>{t().areYouGmText}</p>
          <div class="actions">
            <button class="secondary" onClick={() => setAsking(false)}>
              {t().no}
            </button>
            <button class="primary" onClick={openOverview}>
              {t().yesGm}
            </button>
          </div>
        </Sheet>
      </Show>
    </main>
  )
}
