import { createMemo, createSignal, For, Show } from 'solid-js'

import { t, tr } from '../lib/i18n'
import { must } from '../lib/must'
import { aliveByTeam, teamsOf, wakeNumbers } from '../lib/rules'
import {
  allRoles,
  allTeams,
  dealAgain,
  endGame,
  hideRoles,
  roleById,
  setState,
  showCardAgain,
  state,
  teamById,
  updateSeat,
} from '../lib/store'
import { Skull } from '../ui/icons'
import { RoleList, Segments, showsCounts, TeamTag } from '../ui/shared'
import { Sheet } from '../ui/Sheet'

export function Overview() {
  const game = must(state.game, 'a running game')
  const seats = () => game.seats
  const alive = createMemo(() => aliveByTeam(seats(), roleById))
  const wake = createMemo(() => wakeNumbers(seats().map((s) => roleById(s.role))))

  const [selected, setSelected] = createSignal<{ index: number }>()
  const [panel, setPanel] = createSignal<'roles' | 'new' | 'help'>()

  const byNight = () => state.sort === 'night'
  const order = createMemo(() => {
    // Wake-up numbers start at 1, so 0 means the role sleeps through the night.
    const all = seats().map((seat, index) => ({ index, wakes: wake().get(seat.role) ?? 0 }))
    const indexes = (list: typeof all) => list.map((x) => x.index)
    if (!byNight()) return { awake: indexes(all), asleep: [] }
    return {
      awake: indexes(all.filter((x) => x.wakes > 0).toSorted((a, b) => a.wakes - b.wakes)),
      asleep: indexes(all.filter((x) => x.wakes === 0)),
    }
  })

  const Row = (props: { i: number }) => {
    const seat = () => must(seats()[props.i], 'the player of this row')
    const role = () => roleById(seat().role)
    return (
      <li class="row seat" classList={{ dead: !seat().alive }}>
        <button class="grow name" onClick={() => setSelected({ index: props.i })}>
          <Show when={byNight() && wake().get(seat().role)}>
            {(n) => (
              <span class="wake">
                <span aria-hidden="true">{n()}</span>
                <span class="sr">{t().wakes(n())}</span>
              </span>
            )}
          </Show>
          <span class="emoji" aria-hidden="true">
            {role().icon}
          </span>
          <span class="who">
            <span class="person">{seat().name}</span>
            <Show when={!seat().alive}>
              <span class="sr">{t().dead}</span>
            </Show>
            <small>
              <span>{tr(role().name)}</span>
              <For each={teamsOf(seat(), role())}>{(id) => <TeamTag id={id} />}</For>
            </small>
            <Show when={seat().note}>
              <small class="note">{seat().note}</small>
            </Show>
          </span>
        </button>
        <button
          class="icon-btn skull"
          aria-label={seat().alive ? t().markDead(seat().name) : t().markAlive(seat().name)}
          onClick={() => updateSeat(props.i, (s) => void (s.alive = !s.alive))}
        >
          <Skull />
        </button>
      </li>
    )
  }

  return (
    <main class="overview">
      <div class="topline">
        <button class="link" onClick={hideRoles}>
          {t().hide}
        </button>
        <button class="link" onClick={() => setPanel('new')}>
          {t().newGame}
        </button>
      </div>
      <h1>{t().overview}</h1>

      <div class="tally" role="status">
        <b>{t().aliveOf(seats().filter((s) => s.alive).length, seats().length)}</b>
        <For each={allTeams().filter((x) => alive()[x.id] !== undefined)}>
          {(x) => (
            <TeamTag id={x.id}>
              {' '}
              <b>{alive()[x.id]}</b>
            </TeamTag>
          )}
        </For>
      </div>

      <div class="chips tools">
        <button class="chip" onClick={() => setPanel('roles')}>
          {t().rolesInPlay}
        </button>
        <button class="chip" onClick={() => setPanel('help')}>
          {t().help}
        </button>
      </div>

      <Segments
        label={t().sortBy}
        value={state.sort}
        options={[
          { value: 'player', label: t().byPlayer },
          { value: 'night', label: t().byNight },
        ]}
        onPick={(v) => setState('sort', v)}
      />

      <ul class="rows">
        <For each={order().awake}>{(i) => <Row i={i} />}</For>
      </ul>
      <Show when={order().asleep.length}>
        <h2 class="group">{t().sleeps}</h2>
        <ul class="rows">
          <For each={order().asleep}>{(i) => <Row i={i} />}</For>
        </ul>
      </Show>

      <Show when={selected()} keyed>
        {(s) => <SeatSheet index={s.index} onClose={() => setSelected()} />}
      </Show>

      <Show when={panel() === 'roles'}>
        <Sheet title={t().rolesInPlay} onClose={() => setPanel()}>
          <RoleList counts={game.dealt} withCounts={showsCounts()} />
        </Sheet>
      </Show>
      <Show when={panel() === 'help'}>
        <Sheet title={t().help} onClose={() => setPanel()}>
          <div class="help">
            <For each={t().helpParts}>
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
      </Show>
      <Show when={panel() === 'new'}>
        <Sheet title={t().newGame} onClose={() => setPanel()}>
          <p>{t().newGameText}</p>
          <div class="actions">
            <button class="primary" onClick={dealAgain}>
              {t().sameAgain}
            </button>
            <button class="secondary" onClick={() => endGame('players')}>
              {t().changeSetup}
            </button>
          </div>
        </Sheet>
      </Show>
    </main>
  )
}

function SeatSheet(props: { index: number; onClose: () => void }) {
  const seat = () => must(state.game?.seats[props.index], 'the selected player')
  const role = () => roleById(seat().role)
  const toggleTeam = (id: string) =>
    updateSeat(props.index, (s) => {
      s.extraTeams = s.extraTeams.includes(id)
        ? s.extraTeams.filter((x) => x !== id)
        : [...s.extraTeams, id]
    })

  return (
    <Sheet title={seat().name} onClose={props.onClose}>
      <div class="editor">
        <div class="role-text">
          <span class="emoji big" aria-hidden="true">
            {role().icon}
          </span>
          <div>
            <strong>{tr(role().name)}</strong>
            <p>{tr(role().text)}</p>
          </div>
        </div>

        <fieldset>
          <legend>{t().extraTeams}</legend>
          <p class="hint">{t().extraTeamsHint}</p>
          <div class="chips">
            <For each={allTeams().filter((x) => x.id !== 'solo' && x.id !== role().team)}>
              {(x) => (
                <button
                  class="chip"
                  aria-pressed={seat().extraTeams.includes(x.id)}
                  onClick={() => toggleTeam(x.id)}
                >
                  <TeamTag id={x.id} />
                </button>
              )}
            </For>
          </div>
        </fieldset>

        <label>
          {t().note}
          <input
            value={seat().note}
            onInput={(e) => updateSeat(props.index, (s) => void (s.note = e.currentTarget.value))}
            placeholder={t().notePlaceholder}
            maxlength="120"
            autocomplete="off"
          />
        </label>

        <label>
          {t().changeRole}
          <select
            value={seat().role}
            onChange={(e) => updateSeat(props.index, (s) => void (s.role = e.currentTarget.value))}
          >
            <For each={allTeams().filter((x) => allRoles().some((r) => r.team === x.id))}>
              {(x) => (
                <optgroup label={tr(teamById(x.id).name)}>
                  <For each={allRoles().filter((r) => r.team === x.id)}>
                    {(r) => (
                      <option value={r.id} selected={r.id === seat().role}>
                        {tr(r.name)}
                      </option>
                    )}
                  </For>
                </optgroup>
              )}
            </For>
          </select>
        </label>

        <button class="secondary" onClick={() => showCardAgain(props.index)}>
          {t().showCard}
        </button>
      </div>
    </Sheet>
  )
}
