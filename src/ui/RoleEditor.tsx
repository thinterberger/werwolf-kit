import { createSignal, For, Show } from 'solid-js'

import { t, tr } from '../lib/i18n'
import { must } from '../lib/must'
import { ROLE_ICONS, ROLES, TEAM_COLORS } from '../lib/roles'
import { nightAfter } from '../lib/rules'
import { addTeam, allTeams, removeRole, removeTeam, saveRole, state, teamById } from '../lib/store'
import type { Role } from '../lib/types'
import { TeamTag } from './shared'
import { Sheet } from './Sheet'

export function RoleEditor(props: { role: Role | undefined; onClose: () => void }) {
  // The editor is created anew for every role, so reading the props once is intended.
  const old = props.role
  const [name, setName] = createSignal(old ? tr(old.name) : '')
  const [text, setText] = createSignal(old ? tr(old.text) : '')
  const [team, setTeam] = createSignal(old?.team ?? 'village')
  const [icon, setIcon] = createSignal(old?.icon ?? must(ROLE_ICONS[0], 'an icon'))

  // Night order: "never", "first" or the night position it follows.
  const others = [...ROLES, ...state.roles].filter((r) => r.id !== old?.id)
  const steps = [...new Set(others.flatMap((r) => (r.night === null ? [] : [r.night])))].toSorted(
    (a, b) => a - b,
  )
  const rolesAt = (night: number) =>
    others
      .filter((r) => r.night === night)
      .map((r) => tr(r.name))
      .join(', ')
  const initialNight = () => {
    if (!old || old.night === null) return 'never'
    const position = old.night
    const before = steps.findLast((s) => s < position)
    return before === undefined ? 'first' : String(before)
  }
  const startNight = initialNight()
  const [night, setNight] = createSignal(startNight)

  const [teamForm, setTeamForm] = createSignal(false)
  const [teamName, setTeamName] = createSignal('')
  const [teamColor, setTeamColor] = createSignal(
    must(TEAM_COLORS[state.teams.length % TEAM_COLORS.length], 'a team colour'),
  )
  const createTeam = () => {
    setTeam(addTeam(teamName().trim(), teamColor()))
    setTeamName('')
    setTeamForm(false)
  }
  const canDeleteTeam = () =>
    teamById(team()).custom === true && !others.some((r) => r.team === team())
  const deleteTeam = () => {
    const id = team()
    setTeam('village')
    // The saved role may still point to the team, so it moves along.
    if (old?.team === id) saveRole({ ...old, team: 'village' })
    removeTeam(id)
  }

  const save = (e: Event) => {
    e.preventDefault()
    if (!name().trim()) return
    // A team that was typed but not created yet is meant to be used.
    if (teamForm() && teamName().trim()) createTeam()
    const position = () => {
      if (night() === 'never') return null
      if (old && night() === startNight) return old.night
      return nightAfter(others, night() === 'first' ? null : Number(night()))
    }
    saveRole({
      id: old?.id,
      name: name().trim(),
      text: text().trim(),
      team: team(),
      icon: icon(),
      night: position(),
    })
    props.onClose()
  }

  return (
    <Sheet title={old ? t().editRole : t().newRole} onClose={props.onClose}>
      <form class="editor" onSubmit={save}>
        <label>
          {t().roleName}
          <input
            value={name()}
            onInput={(e) => setName(e.currentTarget.value)}
            maxlength="40"
            required
            autocomplete="off"
          />
        </label>

        <fieldset>
          <legend>{t().mainTeam}</legend>
          <div class="chips">
            <For each={allTeams().filter((x) => x.id !== 'lovers')}>
              {(x) => (
                <button
                  type="button"
                  class="chip"
                  aria-pressed={team() === x.id}
                  onClick={() => setTeam(x.id)}
                >
                  <TeamTag id={x.id} />
                </button>
              )}
            </For>
            <button
              type="button"
              class="chip"
              aria-expanded={teamForm()}
              onClick={() => setTeamForm((v) => !v)}
            >
              + {t().newTeam}
            </button>
          </div>
          <Show when={teamForm()}>
            <div class="team-form">
              <input
                value={teamName()}
                onInput={(e) => setTeamName(e.currentTarget.value)}
                onKeyDown={(e) => {
                  if (e.key !== 'Enter') return
                  e.preventDefault()
                  if (teamName().trim()) createTeam()
                }}
                placeholder={t().teamName}
                aria-label={t().teamName}
                maxlength="24"
                autocomplete="off"
              />
              <div class="swatches">
                <For each={TEAM_COLORS}>
                  {(c, i) => (
                    <button
                      type="button"
                      style={{ '--team': c }}
                      aria-label={t().teamColor(i() + 1)}
                      aria-pressed={teamColor() === c}
                      onClick={() => setTeamColor(c)}
                    />
                  )}
                </For>
              </div>
              <button
                type="button"
                class="secondary"
                disabled={!teamName().trim()}
                onClick={createTeam}
              >
                {t().createTeam}
              </button>
            </div>
          </Show>
          <Show when={canDeleteTeam()}>
            <button type="button" class="link danger" onClick={deleteTeam}>
              {t().deleteTeam(tr(teamById(team()).name))}
            </button>
          </Show>
        </fieldset>

        <label>
          {t().roleText}
          <textarea
            rows="3"
            maxlength="240"
            value={text()}
            onInput={(e) => setText(e.currentTarget.value)}
          />
        </label>

        <label>
          {t().night}
          <select value={night()} onChange={(e) => setNight(e.currentTarget.value)}>
            <option value="never">{t().nightNever}</option>
            <option value="first">{t().nightFirst}</option>
            <For each={steps}>
              {(s) => <option value={String(s)}>{t().nightAfter(rolesAt(s))}</option>}
            </For>
          </select>
        </label>

        <fieldset>
          <legend>{t().icon}</legend>
          <div class="icons">
            <For each={ROLE_ICONS}>
              {(i) => (
                <button
                  type="button"
                  class="emoji"
                  aria-pressed={icon() === i}
                  onClick={() => setIcon(i)}
                >
                  {i}
                </button>
              )}
            </For>
          </div>
        </fieldset>

        <button class="primary" disabled={!name().trim()}>
          {t().save}
        </button>
        <Show when={old?.id} keyed>
          {(id) => (
            <button
              type="button"
              class="link danger"
              onClick={() => {
                removeRole(id)
                props.onClose()
              }}
            >
              {t().deleteRole}
            </button>
          )}
        </Show>
      </form>
    </Sheet>
  )
}
