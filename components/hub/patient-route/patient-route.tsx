import { ClinicSectionHeading } from '@/components/clinic/ClinicText'
import { RouteIcon } from './icons'
import { ROUTE_KINDS } from './kinds'
import { PositionPicker } from './position-picker'
import type { PatientRouteProps, RouteStage, RouteText } from './types'
import './patient-route.css'

/**
 * PatientRoute – маршрут пацієнта (ui-kit §6.15, components-map §36), варіант агрегатора.
 * Серверний компонент: увесь текст іде в HTML, розкриття – <details>. Острів (position-picker.tsx) –
 * вибір «Де ви зараз?», вкладки desktop, «Поділитися», події. Фон, відступи і якір дає Section сторінки.
 */
export function PatientRoute({ route, kind, h2, lead, stages, shareUrl, cite = (text) => text }: PatientRouteProps) {
  const { order, positions } = ROUTE_KINDS[kind]
  const list = stages.filter((s) => s.summary.trim()).sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))
  if (list.length === 0) return null
  const base = `pr-${route}`

  return (
    <PositionPicker
      route={route}
      baseId={base}
      title={h2}
      order={order}
      positions={positions}
      stages={list.map(({ id, title, summary }) => ({ id, title, summary: summary.replace(/\s?\[\d+\]/g, '') }))}
      shareUrl={shareUrl}
      intro={
        <>
          <ClinicSectionHeading>{h2}</ClinicSectionHeading>
          {lead && <p className="pr-lead">{lead}</p>}
        </>
      }
    >
      <ol className="pr-list" style={{ ['--pr-span' as string]: 60 / list.length }}>
        {list.map((s, i) => (
          <StageItem key={s.id} stage={s} cite={cite} baseId={base} first={i === 0} last={i === list.length - 1} />
        ))}
        {/* Місце для картки «Що далі» на desktop: заповнює острів. */}
        <li className="pr-aside-slot" data-pr-aside />
      </ol>
    </PositionPicker>
  )
}

function Badges({ place }: { place: 'tab' | 'body' }) {
  return (
    <span className={`pr-badges pr-badges--${place}`}>
      <span className="pr-badge pr-badge--here">Ви тут</span>
      <span className="pr-badge pr-badge--next">Що далі</span>
    </span>
  )
}

interface StageItemProps {
  stage: RouteStage
  cite: NonNullable<PatientRouteProps['cite']>
  baseId: string
  first: boolean
  last: boolean
}

function StageItem({ stage, cite, baseId, first, last }: StageItemProps) {
  const { details = [], detailsLabel, links = [], urgent, choice } = stage
  const choiceBlock = choice && <StageChoice choice={choice} cite={cite} name={`${baseId}-${stage.id}-choice`} />
  const linkList = links.length > 0 && (
    <ul className="pr-links">
      {links.map((l) => (
        <li key={l.href}><a href={l.href} className="pr-link">{l.label}</a></li>
      ))}
    </ul>
  )

  return (
    <li
      className="pr-stage"
      id={`${baseId}-${stage.id}`}
      data-stage={stage.id}
      data-first={first ? '' : undefined}
      data-last={last ? '' : undefined}
      // Перша вкладка відкрита вже в HTML: розкладка desktop не стрибає під час завантаження.
      data-active={first ? '' : undefined}
    >
      <div className="pr-tab" id={`${baseId}-tab-${stage.id}`}>
        <Badges place="tab" />
        <span className="pr-circle"><RouteIcon name={stage.id} className="pr-circle__icon" /></span>
        <span className="pr-tab__label">{stage.title}</span>
        {stage.duration && <span className="pr-tab__duration">{stage.duration}</span>}
      </div>

      <div className="pr-body" id={`${baseId}-panel-${stage.id}`}>
        <Badges place="body" />
        {stage.timeLabel && <p className="pr-time">{stage.timeLabel}</p>}
        <h3 className="pr-title">{stage.title}</h3>
        <p className="pr-summary">{cite(stage.summary)}</p>
        {stage.budget && <p className="pr-budget">Бюджет кроку: {stage.budget}</p>}
        {urgent && (
          <div className="pr-urgent">
            <h4 className="pr-urgent__title">{cite(urgent.title)}</h4>
            <ul className="pr-urgent__list">{urgent.list.map((l) => <li key={l}>{cite(l)}</li>)}</ul>
          </div>
        )}
        {!detailsLabel && choiceBlock}
        {details.length > 0 ? (
          <details className={`pr-details${detailsLabel ? ' pr-details--titled' : ''}`}>
            <summary className="pr-toggle">
              {detailsLabel ?? 'Детальніше'}
              <RouteIcon name="chevron" width={16} height={16} strokeWidth={2} className="pr-toggle__chevron" />
            </summary>
            <div className="pr-details__inner">
              <RouteTexts items={details} cite={cite} />
              {linkList}
            </div>
          </details>
        ) : linkList}
        {detailsLabel && choiceBlock}
      </div>
    </li>
  )
}

function RouteTexts({ items, cite }: { items: RouteText[]; cite: StageItemProps['cite'] }) {
  return items.map((t, i) => typeof t === 'string'
    ? <p key={i} className="pr-text">{cite(t)}</p>
    : <ul key={i} className="pr-text pr-text--list">{t.list.map((l) => <li key={l}>{cite(l)}</li>)}</ul>)
}

/** Вибір усередині етапу працює на CSS (:has), без JS. Браузер без :has показує всі відповіді одразу. */
function StageChoice({ choice, cite, name }: { choice: NonNullable<RouteStage['choice']>; cite: StageItemProps['cite']; name: string }) {
  return (
    <fieldset className="pr-choice">
      <legend className="pr-picker__legend">{choice.title}</legend>
      {choice.options.map(({ label, text }) => (
        <div key={label} className="pr-choice__option">
          <label className="pr-pill">
            <input type="radio" name={name} value={label} className="pr-pill__input" />
            <span className="pr-pill__text">{label}</span>
          </label>
          {typeof text === 'string' ? (
            <p className="pr-choice__text pr-text">{cite(text)}</p>
          ) : (
            <div className="pr-choice__text pr-choice__text--blocks"><RouteTexts items={text} cite={cite} /></div>
          )}
        </div>
      ))}
    </fieldset>
  )
}
