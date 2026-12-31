import { For } from 'solid-js'

import { t } from '../lib/i18n'
import type { Version } from '../lib/types'
import { Sheet } from './Sheet'

/** The short "How a round works" page of a game. */
export const HelpSheet = (props: {
  parts: { title: string; steps: string[] }[]
  onClose: () => void
}) => (
  <Sheet title={t().help} onClose={props.onClose}>
    <div class="help">
      <For each={props.parts}>
        {(part) => (
          <section>
            <h3>{part.title}</h3>
            <ol>
              <For each={part.steps}>{(s) => <li>{s}</li>}</For>
            </ol>
          </section>
        )}
      </For>
    </div>
  </Sheet>
)

/** In Undercover, what is special about it comes first. */
export const ImposterHelp = (props: { version: Version; onClose: () => void }) => {
  const parts = () => [
    ...(props.version === 'undercover' ? [t().undercoverHelp] : []),
    ...t().imposterHelp,
    ...(props.version === 'undercover' ? [] : [t().undercoverHelp]),
  ]
  return <HelpSheet parts={parts()} onClose={props.onClose} />
}
