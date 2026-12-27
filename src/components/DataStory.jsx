import { useState } from 'react'

function fr(value, digits = 1) {
  return Number(value).toFixed(digits).replace('.', ',')
}

function frInt(value) {
  try {
    return new Intl.NumberFormat('fr-FR').format(value)
  } catch (e) {
    return String(value)
  }
}

/* --------------------------------------------------------------------------
   IQAir — World Air Quality Report 2025 (8th edition, published 24 March 2026)
   Population-weighted annual PM2.5 country average, 2025 data (µg/m³).
   -------------------------------------------------------------------------- */
const COUNTRIES = [
  { name: 'Pakistan', value: 67.3 },
  { name: 'Bangladesh', value: 66.1 },
  { name: 'Tadjikistan', value: 57.3 },
  { name: 'Tchad', value: 53.6 },
  { name: 'République dém. du Congo', short: 'RD Congo', value: 50.2 },
  { name: 'Inde', value: 48.9 },
  { name: 'Chine', value: 29.6 },
  { name: 'France', value: 9.6, highlight: true },
  { name: 'Canada', value: 7.4 },
  { name: 'États-Unis', value: 7.3 },
  { name: 'Suède', value: 5.5 },
  { name: 'Estonie', value: 4.9, clean: true },
  { name: 'Australie', value: 4.4, clean: true },
  { name: 'Islande', value: 3.7, clean: true },
  { name: 'Polynésie française', value: 1.8, clean: true },
]

const WHO_PM25 = 5

const CHART_MODES = {
  exposed: {
    label: 'Les plus exposés',
    names: ['Pakistan', 'Bangladesh', 'Tadjikistan', 'Tchad', 'République dém. du Congo', 'Inde', 'Chine'],
  },
  reference: {
    label: 'France & repères',
    names: ['France', 'Canada', 'États-Unis', 'Suède', 'Estonie', 'Australie', 'Islande', 'Polynésie française'],
  },
}

/* --------------------------------------------------------------------------
   PM2.5 penetration profiles
   -------------------------------------------------------------------------- */
const PROFILES = {
  hair: {
    key: 'hair',
    pill: 'Cheveu',
    pillSub: '≈ 70 µm',
    diameter: '≈ 70 µm de diamètre',
    name: 'Le cheveu, l’échelle de référence',
    desc: 'Un cheveu mesure en moyenne 70 µm de diamètre. C’est l’unité souvent utilisée pour représenter la finesse des particules : il est environ 28 fois plus large qu’une PM2,5.',
    stop: 'Trop grand pour être inhalé : il est arrêté par le nez et la gorge.',
    depth: 1,
    size: 56,
    x: 42,
    y: 50,
  },
  pm10: {
    key: 'pm10',
    pill: 'PM10',
    pillSub: '≤ 10 µm',
    diameter: '≤ 10 µm de diamètre',
    name: 'PM10 · les particules inhalables',
    desc: 'Elles franchissent le nez et la gorge, descendent la trachée et atteignent les bronches. Plus grosses que les PM2,5, elles sont en grande partie retenues par les voies respiratoires.',
    stop: 'Elles s’arrêtent dans les voies respiratoires supérieures et les bronches.',
    depth: 3,
    size: 8,
    x: 77,
    y: 28,
  },
  pm25: {
    key: 'pm25',
    pill: 'PM2,5',
    pillSub: '≤ 2,5 µm',
    diameter: '≤ 2,5 µm de diamètre',
    name: 'PM2,5 · les particules fines',
    desc: 'Environ 30 fois plus fines qu’un cheveu, elles atteignent les alvéoles pulmonaires et peuvent passer dans la circulation sanguine. C’est le polluant le plus dangereux pour la santé à l’échelle mondiale.',
    stop: 'Elles pénètrent jusqu’aux alvéoles et peuvent rejoindre le sang.',
    depth: 4,
    size: 2,
    x: 79,
    y: 74,
  },
}

const DEPTH_STAGES = ['Nez & gorge', 'Trachée', 'Bronches', 'Alvéoles & sang']

/* --------------------------------------------------------------------------
   EEA — EU-27, 2022 data (briefings published 10 December 2024)
   -------------------------------------------------------------------------- */
const LENSES = {
  health: {
    label: 'Santé humaine',
    kicker: 'UE-27 · 2022',
    title: 'Décès prématurés attribuables à la pollution de l’air',
    bars: [
      { name: 'PM2,5', value: 239000, pct: 100, display: '239 000', tone: 'copper' },
      { name: 'Ozone (O₃)', value: 70000, pct: 29.3, display: '70 000', tone: 'sky' },
      { name: 'Dioxyde d’azote (NO₂)', value: 48000, pct: 20.1, display: '48 000', tone: 'mint' },
    ],
    note: 'Ces trois chiffres ne s’additionnent pas : une même personne peut être exposée à plusieurs polluants en même temps.',
    footerKicker: 'Tendance encourageante',
    footerStat: '−45 %',
    footerText: 'de décès attribuables aux PM2,5 entre 2005 et 2022 dans l’UE-27.',
  },
  ecosystems: {
    label: 'Écosystèmes',
    kicker: 'Union européenne · 2022',
    title: 'Une pression qui dépasse les seuils critiques',
    bars: [
      { name: 'Écosystèmes au-dessus des seuils critiques d’azote (eutrophisation)', pct: 73, display: '73 %', tone: 'copper' },
      { name: 'Surface forestière exposée à un ozone au-dessus des niveaux critiques (32 pays AEE)', pct: 62, display: '62 %', tone: 'sky' },
      { name: 'Terres agricoles exposées à l’ozone au-dessus du seuil de protection des végétaux', pct: 33, display: '≈ 33 %', tone: 'mint' },
    ],
    note: 'L’ozone et les dépôts d’azote abîment les feuilles, réduisent la croissance des forêts et des cultures.',
    footerKicker: 'Coût agricole',
    footerStat: '≥ 2 Md€',
    footerText: 'de pertes agricoles estimées, liées notamment à l’ozone.',
  },
}

export default function DataStory() {
  const [chartMode, setChartMode] = useState('exposed')
  const [profileKey, setProfileKey] = useState('pm25')
  const [lens, setLens] = useState('health')

  const mode = CHART_MODES[chartMode]
  const rows = mode.names.map((name) => COUNTRIES.find((c) => c.name === name)).filter(Boolean)
  const scaleMax = chartMode === 'exposed' ? 70 : 12
  const whoPct = (WHO_PM25 / scaleMax) * 100
  const profile = PROFILES[profileKey]
  const lensData = LENSES[lens]
  const sortedCountries = [...COUNTRIES].sort((a, b) => b.value - a.value)

  return (
    <div className="ds">
      {/* ------------------------------------------------ Country chart */}
      <figure className="ds-card ds-card--chart reveal" aria-labelledby="ds-chart-title">
        <figcaption className="ds-card__head">
          <div>
            <p className="ds-kicker"><span className="ds-kicker__dot" aria-hidden="true"></span>Classement mondial · PM2,5</p>
            <h3 className="ds-title" id="ds-chart-title">Où respire-t-on <span className="serif italic text-teal">le plus mauvais air</span> ?</h3>
          </div>
          <p className="ds-intro">
            Concentration annuelle moyenne de particules fines (PM2,5) pondérée par la population, en 2025.
            Plus la barre est longue, plus l’exposition est élevée.
          </p>
        </figcaption>

        <div className="ds-facts" role="list">
          <div className="ds-fact" role="listitem">
            <span className="ds-fact__value">143</span>
            <span className="ds-fact__label">pays et territoires analysés</span>
          </div>
          <div className="ds-fact" role="listitem">
            <span className="ds-fact__value">130<span className="ds-fact__unit">/143</span></span>
            <span className="ds-fact__label">dépassent le seuil annuel de l’OMS (91 %) </span>
          </div>
          <div className="ds-fact" role="listitem">
            <span className="ds-fact__value">14<span className="ds-fact__unit">%</span></span>
            <span className="ds-fact__label">des villes respectent ce seuil (17 % un an plus tôt)</span>
          </div>
        </div>

        <div className="ds-chart__toolbar">
          <div className="ds-seg" role="group" aria-label="Choisir le classement affiché">
            {Object.keys(CHART_MODES).map((key) => (
              <button
                key={key}
                type="button"
                className={`ds-seg__btn${chartMode === key ? ' is-active' : ''}`}
                aria-pressed={chartMode === key ? 'true' : 'false'}
                onClick={() => setChartMode(key)}
              >
                {CHART_MODES[key].label}
              </button>
            ))}
          </div>
          <div className="ds-legend">
            <span className="ds-legend__item">
              <span className="ds-legend__dash" aria-hidden="true"></span>
              Seuil annuel OMS : 5 µg/m³
            </span>
            <span className="ds-legend__item">
              <span className="ds-legend__swatch ds-legend__swatch--clean" aria-hidden="true"></span>
              Conforme au seuil
            </span>
          </div>
        </div>

        <ul className={`ds-chart__rows ds-chart__rows--${chartMode}`} aria-live="polite">
          {rows.map((row, index) => {
            const width = Math.min(100, (row.value / scaleMax) * 100)
            const ratio = row.value / WHO_PM25
            const clean = row.value <= WHO_PM25
            const tone = clean ? 'clean' : (row.highlight ? 'highlight' : 'warm')
            return (
              <li
                key={row.name}
                className={`ds-row${row.highlight ? ' is-highlight' : ''}${clean ? ' is-clean' : ''}`}
                style={{ '--w': width + '%', '--who': whoPct + '%', '--i': index }}
                aria-label={`${row.name} : ${fr(row.value)} microgrammes par mètre cube, ${clean ? 'sous' : fr(ratio) + ' fois'} le seuil annuel de l’OMS`}
              >
                <span className="ds-row__rank" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <span className="ds-row__name" aria-hidden="true">{row.short || row.name}</span>
                <span className="ds-row__track" aria-hidden="true">
                  <span className="ds-row__who" title="Seuil annuel OMS : 5 µg/m³"></span>
                  <span className={`ds-row__bar ds-row__bar--${tone}`}></span>
                </span>
                <span className="ds-row__value" aria-hidden="true">
                  <strong>{fr(row.value)}</strong>
                  <i>µg/m³</i>
                  <em>{clean ? 'sous le seuil' : `${fr(ratio)}× seuil`}</em>
                </span>
              </li>
            )
          })}
        </ul>

        <div className="ds-foot">
          <p className="ds-foot__source">
            <strong>Source :</strong> IQAir, <em>World Air Quality Report 2025</em> (8<sup>e</sup> édition, publiée le 24 mars 2026 ;
            données 2025 ; 143 pays et territoires).{' '}
            <a href="https://www.iqair.com/world-air-quality-report" target="_blank" rel="noopener noreferrer">Consulter le rapport</a>
          </p>
          <p className="ds-foot__method">
            Méthode : moyenne annuelle des PM2,5 pondérée par la population. Seuil annuel recommandé par l’OMS (2021) : 5 µg/m³.
          </p>
        </div>

        <details className="ds-table">
          <summary>Voir toutes les valeurs du classement</summary>
          <div className="ds-table__scroll">
            <table>
              <caption>Concentration annuelle moyenne de PM2,5 pondérée par la population, 2025 (µg/m³)</caption>
              <thead>
                <tr><th scope="col">Pays ou territoire</th><th scope="col">PM2,5 (µg/m³)</th><th scope="col">Rapport au seuil OMS (5 µg/m³)</th></tr>
              </thead>
              <tbody>
                {sortedCountries.map((c) => (
                  <tr key={c.name}>
                    <th scope="row">{c.name}</th>
                    <td>{fr(c.value)}</td>
                    <td>{fr(c.value / WHO_PM25)}×</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </figure>

      <div className="ds-grid">
        {/* ------------------------------------------------ PM2.5 penetration */}
        <article className="ds-card ds-card--particles reveal" aria-labelledby="ds-particle-title">
          <div className="ds-card__head ds-card__head--stack">
            <div>
              <p className="ds-kicker"><span className="ds-kicker__dot ds-kicker__dot--copper" aria-hidden="true"></span>Anatomie d’une particule</p>
              <h3 className="ds-title" id="ds-particle-title">Jusqu’où vont les <span className="serif italic text-teal">particules</span> ?</h3>
            </div>
            <p className="ds-intro">
              Plus une particule est fine, plus elle voyage profondément dans l’appareil respiratoire.
              Choisissez une taille pour suivre son parcours.
            </p>
          </div>

          <div className="ds-pills" role="group" aria-label="Choisir une particule">
            {Object.values(PROFILES).map((p) => (
              <button
                key={p.key}
                type="button"
                className={`ds-pill${profileKey === p.key ? ' is-active' : ''}`}
                aria-pressed={profileKey === p.key ? 'true' : 'false'}
                onClick={() => setProfileKey(p.key)}
              >
                <span className="ds-pill__name">{p.pill}</span>
                <span className="ds-pill__sub">{p.pillSub}</span>
              </button>
            ))}
          </div>

          <div className="ds-particle">
            <div className="ds-scale" aria-hidden="true">
              <div className="ds-scale__grid"></div>
              <span className="ds-scale__reference">Échelle réelle des diamètres</span>
              {Object.values(PROFILES).map((p) => (
                <span
                  key={p.key}
                  className={`ds-scale__dot ds-scale__dot--${p.key}${profileKey === p.key ? ' is-active' : ''}`}
                  style={{ '--size': p.size + '%', '--x': p.x + '%', '--y': p.y + '%' }}
                ></span>
              ))}
              <span className="ds-scale__label ds-scale__label--hair">Cheveu · 70 µm</span>
              <span className="ds-scale__label ds-scale__label--pm10">PM10 · 10 µm</span>
              <span className="ds-scale__label ds-scale__label--pm25">PM2,5 · 2,5 µm</span>
            </div>

            <div className="ds-profile" aria-live="polite">
              <p className="ds-profile__diameter">{profile.diameter}</p>
              <h4 className="ds-profile__name">{profile.name}</h4>
              <p className="ds-profile__desc">{profile.desc}</p>

              <ol
                className="ds-depth"
                data-active={profileKey}
                aria-label={`Profondeur atteinte : ${DEPTH_STAGES.slice(0, profile.depth).join(', ')}`}
              >
                {DEPTH_STAGES.map((stage, i) => {
                  const reached = i < profile.depth
                  const isStop = reached && i === profile.depth - 1 && profile.depth < DEPTH_STAGES.length
                  return (
                    <li
                      key={stage}
                      className={`ds-depth__step${reached ? ' is-reached' : ''}${isStop ? ' is-stop' : ''}`}
                    >
                      <span className="ds-depth__dot" aria-hidden="true"></span>
                      <span className="ds-depth__label">{stage}</span>
                    </li>
                  )
                })}
              </ol>
              <p className="ds-profile__stop">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5"/><path d="M12 8V12.5M12 16H12.01" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
                <span>{profile.stop}</span>
              </p>
            </div>
          </div>

          <p className="ds-foot__source ds-foot__source--tight">
            <strong>Sources :</strong> OMS, fiche « Pollution de l’air ambiant » (mise à jour 2026) ; US EPA, <em>Particle Pollution and Your Health</em>.
            Le diamètre d’un cheveu est une moyenne couramment utilisée comme repère (≈ 70 µm).
          </p>
        </article>

        {/* ------------------------------------------------ Health & ecosystems */}
        <article className="ds-card ds-card--impacts reveal" aria-labelledby="ds-impact-title">
          <div className="ds-card__head ds-card__head--stack">
            <div>
              <p className="ds-kicker"><span className="ds-kicker__dot ds-kicker__dot--sky" aria-hidden="true"></span>Effets mesurés en Europe</p>
              <h3 className="ds-title" id="ds-impact-title">Ce que la pollution <span className="serif italic text-teal">coûte vraiment</span>.</h3>
            </div>
            <p className="ds-intro">
              Santé humaine et écosystèmes subissent la même pression. Changez de regard pour comparer.
            </p>
          </div>

          <div className="ds-seg ds-seg--wide" role="group" aria-label="Choisir l’angle d’analyse">
            {Object.keys(LENSES).map((key) => (
              <button
                key={key}
                type="button"
                className={`ds-seg__btn${lens === key ? ' is-active' : ''}`}
                aria-pressed={lens === key ? 'true' : 'false'}
                onClick={() => setLens(key)}
              >
                {LENSES[key].label}
              </button>
            ))}
          </div>

          <div className="ds-lens" key={lens} aria-live="polite">
            <p className="ds-lens__kicker">{lensData.kicker}</p>
            <h4 className="ds-lens__title">{lensData.title}</h4>

            <ul className="ds-hbars">
              {lensData.bars.map((bar, i) => (
                <li key={bar.name} className="ds-hbar" style={{ '--pct': bar.pct + '%', '--i': i }}>
                  <div className="ds-hbar__top">
                    <span className="ds-hbar__name">{bar.name}</span>
                    <strong className="ds-hbar__value">{bar.display}</strong>
                  </div>
                  <div className="ds-hbar__track" aria-hidden="true">
                    <span className={`ds-hbar__fill ds-hbar__fill--${bar.tone}`}></span>
                  </div>
                </li>
              ))}
            </ul>

            <p className="ds-lens__note">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.4"/><path d="M12 11V16M12 8H12.01" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
              <span>{lensData.note}</span>
            </p>

            <div className="ds-lens__footer">
              <span className="ds-lens__footer-kicker">{lensData.footerKicker}</span>
              <p>
                <strong>{lensData.footerStat}</strong> {lensData.footerText}
              </p>
            </div>
          </div>

          <p className="ds-foot__source ds-foot__source--tight">
            <strong>Source :</strong> Agence européenne pour l’environnement (AEE), <em>Harm to human health from air pollution in Europe:
            burden of disease status 2024</em> et briefing sur les écosystèmes, publiés le 10 décembre 2024 (données 2022).
            UE-27 pour la santé ; 32 pays membres de l’AEE pour les forêts.
          </p>
        </article>
      </div>
    </div>
  )
}
