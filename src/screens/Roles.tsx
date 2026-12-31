import { createMemo, createSignal, For, Show } from 'solid-js'

import { t, tr } from '../lib/i18n'
import { SET_IDS } from '../lib/rules'
import {
  allRoles,
  allTeams,
  changeCount,
  counts,
  pickSet,
  present,
  setState,
  setStep,
  startGame,
  state,
  VILLAGER,
} from '../lib/store'
import type { Counts, Role, SetId, Visibility } from '../lib/types'
import { Back, Minus, Plus } from '../ui/icons'
import { RoleEditor } from '../ui/RoleEditor'
import { Segments, TeamTag } from '../ui/shared'
import { Sheet } from '../ui/Sheet'

export function Roles() {
  const n = () => present().length
  const free = () => counts()[VILLAGER] ?? 0
  const count = (id: string) => Math.max(0, counts()[id] ?? 0)

  // What the last tap on a set changed, shown next to each role.
  const [changes, setChanges] = createSignal<Counts>({})
  const choose = (set: SetId) => {
    const before = counts()
    pickSet(set)
    const after = counts()
    setChanges(
      Object.fromEntries(allRoles().map((r) => [r.id, (after[r.id] ?? 0) - (before[r.id] ?? 0)])),
    )
  }
  const change = (id: string, by: number) => {
    setChanges({})
    changeCount(id, by)
  }

  const [info, setInfo] = createSignal<Role>()
  const [editing, setEditing] = createSignal<Role | 'new'>()

  const teams = createMemo(() =>
    allTeams()
      .map((team) => ({
        team,
        roles: allRoles().filter((r) => r.team === team.id),
        size: () => allRoles().reduce((s, r) => s + (r.team === team.id ? count(r.id) : 0), 0),
      }))
      .filter((g) => g.roles.length),
  )

  const wolves = () =>
    teams()
      .find((g) => g.team.id === 'wolves')
      ?.size() ?? 0
  const [confirming, setConfirming] = createSignal(false)

  const problem = () => {
    if (free() < 0) return t().tooMany(-free())
    if (!wolves()) return t().noWolves
    if (wolves() * 2 >= n()) return t().manyWolves
    if (free() === 0) return t().full
    return ''
  }

  return (
    <main>
      <div class="topline">
        <button class="link" onClick={() => setStep('players')}>
          <Back /> {t().playing(n())}
        </button>
      </div>
      <h1>{t().roles}</h1>

      <Segments
        label={t().sets}
        value={state.counts ? null : state.set}
        options={SET_IDS.map((id) => ({ value: id, label: t()[id] }))}
        onPick={choose}
      />
      <p class="hint under">{state.counts ? t().adjusted : t()[`${state.set}Hint`]}</p>

      <div class="balance" aria-hidden="true">
        <For each={teams()}>
          {(g) => (
            <span
              style={{ '--team': g.team.color, 'flex-grow': g.size() }}
              classList={{ none: !g.size() }}
            />
          )}
        </For>
      </div>

      <For each={teams()}>
        {(g) => (
          <section>
            <h2 class="group">
              <TeamTag id={g.team.id}>
                {' '}
                <b>{g.size()}</b>
              </TeamTag>
            </h2>
            <ul class="rows">
              <For each={g.roles}>
                {(r) => (
                  <li class="row" classList={{ off: !count(r.id) }}>
                    <button
                      class="grow name"
                      onClick={() => (r.custom === true ? setEditing(r) : setInfo(r))}
                    >
                      <span class="emoji" aria-hidden="true">
                        {r.icon}
                      </span>
                      <span>
                        {tr(r.name)}{' '}
                        <Show when={changes()[r.id]}>
                          {(d) => <span class="change">{d() > 0 ? `+${d()}` : `−${-d()}`}</span>}
                        </Show>
                        <Show when={r.id === VILLAGER}>
                          <small>{t().fillsRest}</small>
                        </Show>
                      </span>
                    </button>
                    <Show
                      when={r.id !== VILLAGER}
                      fallback={<output class="alone">{count(r.id)}</output>}
                    >
                      <div class="stepper">
                        <button
                          class="icon-btn"
                          aria-label={t().fewer(tr(r.name))}
                          disabled={!count(r.id)}
                          onClick={() => change(r.id, -1)}
                        >
                          <Minus />
                        </button>
                        <output>{count(r.id)}</output>
                        <button
                          class="icon-btn"
                          aria-label={t().more(tr(r.name))}
                          disabled={free() <= 0}
                          onClick={() => change(r.id, 1)}
                        >
                          <Plus />
                        </button>
                      </div>
                    </Show>
                  </li>
                )}
              </For>
            </ul>
          </section>
        )}
      </For>

      <button class="secondary wide" onClick={() => setEditing('new')}>
        {t().newRole}
      </button>

      <section class="setting">
        <h2>{t().visibility}</h2>
        <Segments<Visibility>
          label={t().visibility}
          value={state.visibility}
          options={[
            { value: 'full', label: t().visFull },
            { value: 'names', label: t().visNames },
            { value: 'hidden', label: t().visHidden },
          ]}
          onPick={(v) => setState('visibility', v)}
        />
      </section>

      <footer class="bar">
        <Show when={problem()}>
          <p class="hint" role="status">
            {problem()}
          </p>
        </Show>
        <button
          class="primary"
          disabled={free() < 0}
          onClick={() => (wolves() ? startGame() : setConfirming(true))}
        >
          {t().deal}
        </button>
      </footer>

      <Show when={confirming()}>
        <Sheet title={t().noWolvesAsk} onClose={() => setConfirming(false)}>
          <p>{t().noWolves}</p>
          <div class="actions">
            <button class="primary" onClick={() => setConfirming(false)}>
              {t().changeRoles}
            </button>
            <button class="secondary" onClick={startGame}>
              {t().dealAnyway}
            </button>
          </div>
        </Sheet>
      </Show>
      <Show when={info()} keyed>
        {(r) => (
          <Sheet
            title={
              <>
                <span class="emoji" aria-hidden="true">
                  {r.icon}
                </span>{' '}
                {tr(r.name)}
              </>
            }
            onClose={() => setInfo()}
          >
            <TeamTag id={r.team} />
            <p>{tr(r.text)}</p>
          </Sheet>
        )}
      </Show>
      <Show when={editing()} keyed>
        {(r) => <RoleEditor role={r === 'new' ? undefined : r} onClose={() => setEditing()} />}
      </Show>
    </main>
  )
}
