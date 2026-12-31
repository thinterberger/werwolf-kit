import { type JSX, onCleanup, onMount } from 'solid-js'

import { t } from '../lib/i18n'
import { Close } from './icons'

/** A modal panel. Render it only while it should be open. */
export function Sheet(props: { title: JSX.Element; onClose: () => void; children: JSX.Element }) {
  let ref!: HTMLDialogElement
  const closed = () => props.onClose()
  onMount(() => {
    ref.addEventListener('close', closed)
    ref.showModal()
  })
  onCleanup(() => {
    ref.removeEventListener('close', closed)
    ref.close()
  })
  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- A tap next to the panel closes it. For keyboards, the browser does the same on Escape.
    <dialog
      ref={ref}
      aria-labelledby="sheet-title"
      onClick={(e) => e.target === ref && ref.close()}
    >
      <div class="sheet">
        <header>
          <h2 id="sheet-title" tabindex="-1" autofocus>
            {props.title}
          </h2>
          <button class="icon-btn" aria-label={t().close} onClick={() => ref.close()}>
            <Close />
          </button>
        </header>
        {props.children}
      </div>
    </dialog>
  )
}
