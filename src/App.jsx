import { useEffect } from 'react'
import MagneticText from './components/MagneticText.jsx'
import Intro from './components/Intro.jsx'
import DataStory from './components/DataStory.jsx'
import ParticleJourney from './components/ParticleJourney.jsx'

export default function App() {
  useEffect(() => {
    let disposed = false

    // The magnetic engine and the premium experience layer are manual in React.
    window.AIRCLAIR_MAGNETIC_MANUAL = true
    window.AIRCLAIR_PREMIUM_MANUAL = true

    // init effects after mount
    import('./effects.js').then((m) => m.initEffects && m.initEffects()).catch(() => {})
    import('./threeScene.js').then((m) => m.initThreeScenes && m.initThreeScenes()).catch(() => {})
    import('./lib/magneticTypography.js').then(() => {
      if (disposed || typeof window.AirclairMagneticFactory !== 'function') return
      if (window.AirclairMagnetic && typeof window.AirclairMagnetic.destroy === 'function') {
        window.AirclairMagnetic.destroy()
      }
      window.AirclairMagnetic = window.AirclairMagneticFactory(window.AIRCLAIR_MAGNETIC_CONFIG || {})
    }).catch(() => {})
    import('./lib/premium.js').then(() => {
      if (disposed || typeof window.AirclairPremiumFactory !== 'function') return
      if (window.AirclairPremium && typeof window.AirclairPremium.destroy === 'function') {
        window.AirclairPremium.destroy()
      }
      window.AirclairPremium = window.AirclairPremiumFactory()
    }).catch(() => {})

    return () => {
      disposed = true
      if (window.AirclairMagnetic && typeof window.AirclairMagnetic.destroy === 'function') {
        window.AirclairMagnetic.destroy()
        window.AirclairMagnetic = null
      }
      if (window.AirclairPremium && typeof window.AirclairPremium.destroy === 'function') {
        window.AirclairPremium.destroy()
        window.AirclairPremium = null
      }
    }
  }, [])

  return (
    <>
  {/* Signature intro */}
  <Intro />

{/* Ambient background layers */}
  <div className="ambient ambient--a" aria-hidden="true"></div>
  <div className="ambient ambient--b" aria-hidden="true"></div>
  <div className="grain" aria-hidden="true"></div>

  {/* Navigation */}
  <header className="site-header" id="site-header">
    <a className="brand" href="#accueil" aria-label="Airclair - retour à l'accueil">
      <span className="brand__mark" aria-hidden="true">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="12" cy="12" r="4" fill="currentColor" opacity="0.9"/>
          <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1" opacity="0.45"/>
          <path d="M12 2V4.5M12 19.5V22M2 12H4.5M19.5 12H22" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.45"/>
        </svg>
      </span>
      <span className="brand__name">airclair</span>
    </a>

    <div className="header-right">
      <nav className="main-nav" id="main-nav" aria-label="Navigation principale">
        <a className="nav-link" href="#air">L'air</a>
        <a className="nav-link" href="#comprendre">Comprendre</a>
        <a className="nav-link" href="#modele-3d">Modèle 3D</a>
        <a className="nav-link" href="#polluants">Polluants</a>
        <a className="nav-link" href="#impacts">Impacts</a>
        <a className="nav-link" href="#donnees">Données</a>
        <a className="nav-link" href="#parcours">Voyage</a>
        <a className="nav-link" href="#agir">Agir</a>
        <a className="nav-pill" href="#agir">
          <span>Passer à l'action</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12H19M19 12L13 6M19 12L13 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </a>
      </nav>

      <button className="theme-toggle" id="theme-toggle" type="button" aria-label="Activer le thème sombre" aria-pressed="false" title="Basculer entre le thème clair et le thème sombre">
        <span className="theme-toggle__track" aria-hidden="true">
          <span className="theme-toggle__stars"></span>
          <span className="theme-toggle__knob">
            <svg className="theme-toggle__icon theme-toggle__icon--sun" width="16" height="16" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="4.1" fill="currentColor"/>
              <path d="M12 2.4V4.9M12 19.1V21.6M2.4 12H4.9M19.1 12H21.6M5.2 5.2L7 7M17 17L18.8 18.8M18.8 5.2L17 7M7 17L5.2 18.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
            <svg className="theme-toggle__icon theme-toggle__icon--moon" width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M20.4 14.6A8.6 8.6 0 1 1 9.4 3.6a6.9 6.9 0 0 0 11 11Z" fill="currentColor"/>
            </svg>
          </span>
        </span>
      </button>

      <button className="menu-toggle" id="menu-toggle" aria-label="Ouvrir le menu" aria-expanded="false" aria-controls="main-nav">
        <span></span><span></span>
      </button>
    </div>
  </header>

  <main id="accueil">
    {/* HERO */}
    <section className="hero" aria-label="Introduction">
      <div className="hero__bg" aria-hidden="true">
        <img className="hero__bg-photo" src="/assets/photos/sky.jpg" alt="" loading="eager" fetchPriority="high" decoding="async" />
        <div className="hero__bg-scrim"></div>
        <div className="hero__bg-scrim hero__bg-scrim--bottom"></div>
      </div>
      <div className="hero__canvas-wrap" aria-hidden="true">
        <canvas id="particle-canvas" className="hero__canvas"></canvas>
      </div>

      <div className="hero__inner">
        <p className="eyebrow hero__eyebrow reveal">
          <span className="eyebrow__line" aria-hidden="true"></span>
          <span>L'air qui nous entoure</span>
        </p>

        <MagneticText as="h1" className="hero__title reveal" data-magnify>
          <span className="hero__title-line">{"L'air que nous"}</span>
          <span className="hero__title-line hero__title-line--serif">respirons.</span>
        </MagneticText>

        <p className="hero__lead reveal">
          Invisible, inodore, sans poids apparent : l'air est pourtant le lien le plus
          intime qui nous unit au vivant. Mélange fragile de gaz, il nous nourrit à
          chaque respiration — et se dégrade sous l'effet de la pollution.
        </p>

        <div className="hero__actions reveal">
          <a className="btn btn--primary" href="#air">
            <span>Découvrir l'air</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12H19M19 12L13 6M19 12L13 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </a>
          <a className="btn btn--ghost" href="#modele-3d">
            <span>Voir le modèle 3D</span>
          </a>
        </div>

        <div className="hero__meta reveal">
          <div className="hero__meta-item">
            <span className="hero__meta-value">8,1&nbsp;M</span>
            <span className="hero__meta-label">décès prématurés / an (2021)</span>
          </div>
          <div className="hero__meta-divider" aria-hidden="true"></div>
          <div className="hero__meta-item">
            <span className="hero__meta-value">99&nbsp;%</span>
            <span className="hero__meta-label">population exposée (2023)</span>
          </div>
          <div className="hero__meta-divider" aria-hidden="true"></div>
          <div className="hero__meta-item">
            <span className="hero__meta-value">PM2,5</span>
            <span className="hero__meta-label">polluant critique</span>
          </div>
        </div>
        <p className="hero__meta-source reveal">
          Sources&nbsp;: HEI, <em>State of Global Air 2024</em> · OMS, fiche « Pollution de l’air ambiant », 2026
        </p>

      </div>

      <div className="hero__visual reveal">
        <div className="hero-orb" id="hero-orb">
          <div className="hero-orb__stage">
            <div className="hero-orb__halo" aria-hidden="true"></div>
            <div className="hero-orb__ring hero-orb__ring--outer" aria-hidden="true"></div>
            <div className="hero-orb__ring hero-orb__ring--mid" aria-hidden="true"></div>
            <div className="hero-orb__frame">
              <div
                id="globe-container"
                className="hero-orb__canvas is-loading"
                tabIndex="0"
                role="application"
                aria-busy="true"
                aria-roledescription="globe 3D interactif"
                aria-label="Terre réaliste en 3D interactive. Glissez pour la faire tourner, utilisez les boutons plus et moins pour zoomer, les flèches du clavier pour pivoter, ou double-cliquez pour réinitialiser."
                data-globe-state="loading"
              >
                <div className="globe-fallback" aria-hidden="true">
                  <div className="globe-fallback__sphere"></div>
                  <span className="globe-fallback__note">Vue 3D indisponible sur cet appareil</span>
                </div>
                <div className="globe-loader" id="globe-loader" role="status">
                  <span className="globe-loader__spinner" aria-hidden="true"></span>
                  <span className="globe-loader__label">Chargement de la Terre…</span>
                </div>
              </div>
              <div className="hero-orb__overlay" aria-hidden="true">
                <div className="hero-orb__badge hero-orb__badge--tl">
                  <span className="hero-orb__badge-dot"></span>
                  <span>Terre interactive &bull; vue 3D</span>
                </div>
                <div className="hero-orb__badge hero-orb__badge--br">
                  <span className="hero-orb__badge-label">Seuil annuel OMS &middot; PM2,5</span>
                  <span className="hero-orb__badge-value">5 <small>µg/m³</small></span>
                </div>
              </div>
              <div className="hero-orb__controls" role="group" aria-label="Contrôles de la Terre 3D">
                <button id="globe-zoom-in" className="orb-btn" type="button" aria-label="Zoomer sur la Terre" title="Zoomer">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>
                </button>
                <button id="globe-zoom-out" className="orb-btn" type="button" aria-label="Dézoomer" title="Dézoomer">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12H19" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>
                </button>
                <button id="globe-reset" className="orb-btn" type="button" aria-label="Réinitialiser la vue de la Terre" title="Réinitialiser la vue">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.34-5.66M20 4v4.5h-4.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </button>
              </div>
            </div>
          </div>
          <p className="hero-orb__hint">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3.5 12H20.5M6.5 8.5L3.5 12L6.5 15.5M17.5 8.5L20.5 12L17.5 15.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
            <span>Glissez pour tourner &middot; cliquez puis molette (ou pincez) pour zoomer &middot; double-clic pour réinitialiser</span>
          </p>
          <div className="hero__stat-card hero__stat-card--float">
            <p className="hero__stat-label">Selon l’OMS</p>
            <p className="hero__stat-value">99<span className="hero__stat-unit">%</span></p>
            <p className="hero__stat-text">de la population mondiale respire un air qui dépasse les seuils de qualité recommandés.</p>
            <p className="hero__stat-source">OMS, fiche « Pollution de l’air ambiant », 2026 (données 2023)</p>
          </div>
        </div>
      </div>
    </section>

    {/* TICKER */}
    <div className="ticker" aria-hidden="true">
      <div className="ticker__track">
        <span className="ticker__item"><span className="ticker__dot"></span>Air pur</span>
        <span className="ticker__item"><span className="ticker__dot ticker__dot--amber"></span>Particules fines</span>
        <span className="ticker__item"><span className="ticker__dot"></span>Santé publique</span>
        <span className="ticker__item"><span className="ticker__dot ticker__dot--amber"></span>Qualité de l'air</span>
        <span className="ticker__item"><span className="ticker__dot"></span>Agir maintenant</span>
        <span className="ticker__item"><span className="ticker__dot ticker__dot--amber"></span>Émissions</span>
        <span className="ticker__item"><span className="ticker__dot"></span>Air pur</span>
        <span className="ticker__item"><span className="ticker__dot ticker__dot--amber"></span>Particules fines</span>
        <span className="ticker__item"><span className="ticker__dot"></span>Santé publique</span>
        <span className="ticker__item"><span className="ticker__dot ticker__dot--amber"></span>Qualité de l'air</span>
        <span className="ticker__item"><span className="ticker__dot"></span>Agir maintenant</span>
        <span className="ticker__item"><span className="ticker__dot ticker__dot--amber"></span>Émissions</span>
      </div>
    </div>

    {/* L'AIR */}
    <section className="section section--air" id="air" aria-labelledby="air-title">
      <div className="container">
        <div className="section-heading section-heading--split">
          <div>
            <p className="eyebrow reveal">
              <span className="eyebrow__line" aria-hidden="true"></span>
              <span>L'air, cet invisible</span>
            </p>
            <MagneticText as="h2" className="section-title reveal" id="air-title" data-magnify>
              {"L'air qui "}<span className="serif italic text-teal">nous entoure</span>.
            </MagneticText>
          </div>
          <p className="section-lead reveal">
            Nous vivons au fond d'un océan d'air. Invisible, inodore et plus léger que
            nous ne l'imaginons, il rend la vie possible et relie chaque être vivant
            à tous les autres. Apprenons à mieux le connaître.
          </p>
        </div>

        {/* Feature: NASA Earth horizon + explanation */}
        <div className="air-feature">
          <figure className="air-feature__figure reveal">
            <div className="air-feature__media">
              <img src="/assets/photos/air-horizon.jpg" alt="Le limbe terrestre photographié depuis la Station spatiale internationale : une fine ligne bleue d'atmosphère sépare la Terre de l'espace noir" loading="lazy" decoding="async" />
              <span className="air-feature__credit">NASA &middot; Expédition 20</span>
            </div>
            <figcaption className="air-feature__caption">
              <span className="air-feature__caption-index">01</span>
              <span>Le limbe terrestre vu depuis l'ISS : l'atmosphère n'est qu'une fine pellicule bleutée à la surface de la planète.</span>
            </figcaption>
          </figure>

          <div className="air-feature__body reveal">
            <p className="air-kicker">Une fine pellicule de vie</p>
            <MagneticText as="h3" className="air-subtitle" data-magnify>{"Un mélange de gaz invisible, mais bien réel."}</MagneticText>
            <p className="air-text">
              L'air n'est pas du vide : c'est un mélange de gaz si léger et si transparent
              qu'on l'oublie. Pourtant, un seul mètre cube d'air pèse environ 1,2 kilogramme
              au niveau de la mer — l'équivalent d'un gros carton de lait.
            </p>
            <p className="air-text">
              L'essentiel de cet air tient dans une couche très mince : près de 99 % de sa
              masse se concentre dans les 30 premiers kilomètres au-dessus de nos têtes,
              et la moitié se trouve sous 5 500 mètres d'altitude, là où vivent et volent
              la plupart des êtres vivants. À l'échelle de la Terre, c'est plus fin que la
              peau d'une pomme.
            </p>

            <div className="air-facts">
              <div className="air-fact">
                <span className="air-fact__value">~15 000 L</span>
                <span className="air-fact__label">d'air respirés chaque jour par un adulte</span>
              </div>
              <div className="air-fact">
                <span className="air-fact__value">21 %</span>
                <span className="air-fact__label">d'oxygène, indispensable à nos cellules</span>
              </div>
              <div className="air-fact">
                <span className="air-fact__value">30 km</span>
                <span className="air-fact__label">renferment près de 99 % de la masse de l'atmosphère</span>
              </div>
            </div>
          </div>
        </div>

        {/* Composition */}
        <div className="air-comp reveal">
          <div className="air-comp__head">
            <div>
              <p className="air-kicker">Composition de l'air sec</p>
              <MagneticText as="h3" className="air-subtitle" data-magnify>{"De quoi l'air est-il fait ?"}</MagneticText>
            </div>
            <p className="air-comp__lead">
              Deux gaz se partagent presque tout l'air que nous respirons. Les autres
              composants, présents en quantités infimes, n'en sont pas moins essentiels.
            </p>
          </div>

          <div className="comp-stack" role="img" aria-label="Répartition des gaz dans l'air sec : azote 78,08 %, oxygène 20,95 %, argon 0,93 %, dioxyde de carbone 0,04 %, autres gaz en traces">
            <span className="comp-stack__seg comp-stack__seg--n2" style={{'--w': '78.08%'}}><span>Azote 78,08 %</span></span>
            <span className="comp-stack__seg comp-stack__seg--o2" style={{'--w': '20.95%'}}><span>Oxygène 20,95 %</span></span>
            <span className="comp-stack__seg comp-stack__seg--ar" style={{'--w': '0.93%'}}><span className="visually-hidden">Argon 0,93 %</span></span>
            <span className="comp-stack__seg comp-stack__seg--co2" style={{'--w': '0.04%'}}><span className="visually-hidden">Dioxyde de carbone 0,04 %</span></span>
          </div>

          <ul className="comp-list">
            <li className="comp-row">
              <div className="comp-row__head">
                <span className="comp-row__dot comp-row__dot--n2" aria-hidden="true"></span>
                <span className="comp-row__name">Azote <span className="comp-row__formula">N₂</span></span>
                <span className="comp-row__value">78,08 %</span>
              </div>
              <div className="comp-row__track" aria-hidden="true"><span className="comp-row__fill comp-row__fill--n2" style={{'--w': '78.08%'}}></span></div>
              <p className="comp-row__role">Le grand diluant de l'atmosphère : il apporte volume et pression sans entretenir la combustion.</p>
            </li>
            <li className="comp-row">
              <div className="comp-row__head">
                <span className="comp-row__dot comp-row__dot--o2" aria-hidden="true"></span>
                <span className="comp-row__name">Oxygène <span className="comp-row__formula">O₂</span></span>
                <span className="comp-row__value">20,95 %</span>
              </div>
              <div className="comp-row__track" aria-hidden="true"><span className="comp-row__fill comp-row__fill--o2" style={{'--w': '20.95%'}}></span></div>
              <p className="comp-row__role">Le carburant de la respiration : nos cellules l'utilisent pour produire leur énergie.</p>
            </li>
            <li className="comp-row">
              <div className="comp-row__head">
                <span className="comp-row__dot comp-row__dot--ar" aria-hidden="true"></span>
                <span className="comp-row__name">Argon <span className="comp-row__formula">Ar</span></span>
                <span className="comp-row__value">0,93 %</span>
              </div>
              <div className="comp-row__track" aria-hidden="true"><span className="comp-row__fill comp-row__fill--ar" style={{'--w': '0.93%'}}></span></div>
              <p className="comp-row__role">Un gaz noble discret, chimiquement inerte, issu de la désintégration de roches.</p>
            </li>
            <li className="comp-row">
              <div className="comp-row__head">
                <span className="comp-row__dot comp-row__dot--co2" aria-hidden="true"></span>
                <span className="comp-row__name">Dioxyde de carbone <span className="comp-row__formula">CO₂</span></span>
                <span className="comp-row__value">0,04 %</span>
              </div>
              <div className="comp-row__track" aria-hidden="true"><span className="comp-row__fill comp-row__fill--co2" style={{'--w': '0.04%'}}></span></div>
              <p className="comp-row__role">Indispensable à la photosynthèse des plantes, mais son accumulation réchauffe le climat.</p>
            </li>
            <li className="comp-row">
              <div className="comp-row__head">
                <span className="comp-row__dot comp-row__dot--trace" aria-hidden="true"></span>
                <span className="comp-row__name">Gaz traces <span className="comp-row__formula">Ne, He, CH₄, H₂…</span></span>
                <span className="comp-row__value">~0,001 %</span>
              </div>
              <div className="comp-row__track" aria-hidden="true"><span className="comp-row__fill comp-row__fill--trace" style={{'--w': '0.001%'}}></span></div>
              <p className="comp-row__role">Présents en quantités infimes : néon, hélium, méthane, krypton, hydrogène, ozone…</p>
            </li>
          </ul>

          <div className="air-comp__note">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3C9.5 5.5 8 8.5 8 12C8 14.5 9 17 11 19M12 3C14.5 5.5 16 8.5 16 12C16 14.5 15 17 13 19M4 13C6 12 8 12 8 12M20 13C18 12 16 12 16 12M12 21V19" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
            <p>À ces gaz s'ajoutent de la <strong>vapeur d'eau</strong> (0 à 4 % selon la température et le lieu) et des <strong>aérosols</strong> microscopiques : poussières, sel marin, pollen, cendres… C'est précisément dans cette part infime que se glissent les polluants.</p>
          </div>
        </div>

        {/* Roles */}
        <div className="air-roles">
          <div className="air-roles__head">
            <p className="air-kicker">À quoi sert l'air ?</p>
            <MagneticText as="h3" className="air-subtitle" data-magnify>{"Quatre rôles vitaux, souvent oubliés."}</MagneticText>
          </div>
          <div className="air-roles__grid">
            <article className="air-role reveal">
              <div className="air-role__icon" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M3 8H14.5C16.4 8 18 6.6 18 5C18 3.9 17 3 16 3C15 3 14.2 3.7 14 4.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/><path d="M3 12H19C20.7 12 22 13.3 22 15C22 16.1 21 17 20 17C19 17 18.2 16.3 18 15.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/><path d="M3 16H12.5C14.4 16 16 17.4 16 19C16 20.1 15 21 14 21C13 21 12.2 20.3 12 19.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>
              </div>
              <span className="air-role__num">01</span>
              <h4 className="air-role__title">Respirer</h4>
              <p className="air-role__text">Chaque inspiration prélève l'oxygène dont nos cellules ont besoin ; chaque expiration rejette du dioxyde de carbone. Un adulte fait passer près de 15 000 litres d'air dans ses poumons chaque jour.</p>
            </article>
            <article className="air-role reveal">
              <div className="air-role__icon" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M12 3L5 6V11C5 15.8 7.9 19.6 12 21C16.1 19.6 19 15.8 19 11V6L12 3Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/><path d="M9 12L11.2 14.2L15.2 10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </div>
              <span className="air-role__num">02</span>
              <h4 className="air-role__title">Protéger</h4>
              <p className="air-role__text">La couche d'ozone de la stratosphère filtre la majorité des rayons ultraviolets, tandis que l'atmosphère ralentit et consume la plupart des météorites avant qu'elles n'atteignent le sol.</p>
            </article>
            <article className="air-role reveal">
              <div className="air-role__icon" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M5 19C5 12 9 6 19 5C19 15 13 19 5 19Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/><path d="M5 19C8 14 11 11.5 15 9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>
              </div>
              <span className="air-role__num">03</span>
              <h4 className="air-role__title">Faire vivre</h4>
              <p className="air-role__text">Le CO₂ est la matière première de la photosynthèse, et le vent transporte pollen, graines et humidité. L'air est aussi le messager du son : sans lui, aucun bruit ne voyagerait jusqu'à nos oreilles.</p>
            </article>
            <article className="air-role reveal">
              <div className="air-role__icon" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.4"/><path d="M12 3C9 6 8 9 8 12C8 15 9 18 12 21M12 3C15 6 16 9 16 12C16 15 15 18 12 21M3.5 9H20.5M3.5 15H20.5" stroke="currentColor" strokeWidth="1.4"/></svg>
              </div>
              <span className="air-role__num">04</span>
              <h4 className="air-role__title">Réguler le climat</h4>
              <p className="air-role__text">Les gaz à effet de serre retiennent une partie de la chaleur du Soleil et maintiennent une température moyenne de 15 °C sur Terre, au lieu de −18 °C sans eux. Trop d'entre eux, et l'équilibre se dérègle.</p>
            </article>
          </div>
        </div>

        {/* Atmosphere layers accordion */}
        <div className="air-layers">
          <div className="air-layers__visual reveal">
            <figure className="air-layers__figure">
              <div className="air-layers__media">
                <img src="/assets/photos/air-layers.jpg" alt="Photographie de l'atmosphère terrestre prise depuis la Station spatiale internationale, montrant les différentes couches colorées au-dessus de l'horizon" loading="lazy" decoding="async" />
                <span className="air-layers__badge">NASA &middot; ISS</span>
              </div>
              <figcaption className="air-layers__caption">
                <span className="air-layers__caption-tag">Orbite basse</span>
                <span>Les couches de l'atmosphère photographiées en bordure de la Terre.</span>
              </figcaption>
            </figure>
          </div>

          <div className="air-layers__content">
            <p className="air-kicker reveal">Voyage vertical</p>
            <MagneticText as="h3" className="air-subtitle reveal" data-magnify>{"Les cinq étages de l'atmosphère."}</MagneticText>
            <p className="air-text reveal">
              L'air n'est pas réparti uniformément : sa densité et sa température changent
              avec l'altitude. Cliquez sur une couche pour l'explorer.
            </p>

            <div className="layers" data-accordion>
              <article className="layer-item is-open">
                <h4 className="layer-item__heading">
                  <button className="layer-item__trigger" type="button" aria-expanded="true" aria-controls="layer-panel-1" id="layer-trigger-1">
                    <span className="layer-item__num">01</span>
                    <span className="layer-item__name">Troposphère</span>
                    <span className="layer-item__alt">0 – 12 km</span>
                    <span className="layer-item__icon" aria-hidden="true">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M12 5V19M12 19L6 13M12 19L18 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    </span>
                  </button>
                </h4>
                <div className="layer-item__panel" id="layer-panel-1" role="region" aria-labelledby="layer-trigger-1">
                  <div className="layer-item__panel-inner">
                    <p>C'est notre air de tous les jours : il concentre près de 80 % de la masse de l'atmosphère. Les nuages, la pluie, le vent et les montagnes y tiennent dans une couche très fine. C'est aussi là que s'accumulent la majorité des polluants.</p>
                    <div className="layer-item__tags">
                      <span>Météo &amp; nuages</span><span>80 % de la masse</span><span>Pollution urbaine</span>
                    </div>
                  </div>
                </div>
              </article>

              <article className="layer-item">
                <h4 className="layer-item__heading">
                  <button className="layer-item__trigger" type="button" aria-expanded="false" aria-controls="layer-panel-2" id="layer-trigger-2">
                    <span className="layer-item__num">02</span>
                    <span className="layer-item__name">Stratosphère</span>
                    <span className="layer-item__alt">12 – 50 km</span>
                    <span className="layer-item__icon" aria-hidden="true">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M12 5V19M12 19L6 13M12 19L18 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    </span>
                  </button>
                </h4>
                <div className="layer-item__panel" id="layer-panel-2" role="region" aria-labelledby="layer-trigger-2">
                  <div className="layer-item__panel-inner">
                    <p>L'ozone y forme une couche protectrice, entre 15 et 35 km d'altitude, qui absorbe la majeure partie des rayons ultraviolets nocifs. L'air y est stable et sec : les avions de ligne y croisent au-dessus des nuages.</p>
                    <div className="layer-item__tags">
                      <span>Couche d'ozone</span><span>Filtre anti-UV</span><span>Vols long-courriers</span>
                    </div>
                  </div>
                </div>
              </article>

              <article className="layer-item">
                <h4 className="layer-item__heading">
                  <button className="layer-item__trigger" type="button" aria-expanded="false" aria-controls="layer-panel-3" id="layer-trigger-3">
                    <span className="layer-item__num">03</span>
                    <span className="layer-item__name">Mésosphère</span>
                    <span className="layer-item__alt">50 – 85 km</span>
                    <span className="layer-item__icon" aria-hidden="true">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M12 5V19M12 19L6 13M12 19L18 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    </span>
                  </button>
                </h4>
                <div className="layer-item__panel" id="layer-panel-3" role="region" aria-labelledby="layer-trigger-3">
                  <div className="layer-item__panel-inner">
                    <p>L'air y est si raréfié que la température chute jusqu'à −90 °C : c'est l'endroit le plus froid de l'atmosphère. Les étoiles filantes s'y consument et s'éteignent avant d'atteindre le sol.</p>
                    <div className="layer-item__tags">
                      <span>Étoiles filantes</span><span>Jusqu'à −90 °C</span><span>Air très raréfié</span>
                    </div>
                  </div>
                </div>
              </article>

              <article className="layer-item">
                <h4 className="layer-item__heading">
                  <button className="layer-item__trigger" type="button" aria-expanded="false" aria-controls="layer-panel-4" id="layer-trigger-4">
                    <span className="layer-item__num">04</span>
                    <span className="layer-item__name">Thermosphère</span>
                    <span className="layer-item__alt">85 – 600 km</span>
                    <span className="layer-item__icon" aria-hidden="true">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M12 5V19M12 19L6 13M12 19L18 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    </span>
                  </button>
                </h4>
                <div className="layer-item__panel" id="layer-panel-4" role="region" aria-labelledby="layer-trigger-4">
                  <div className="layer-item__panel-inner">
                    <p>Les molécules y sont si espacées qu'elles absorbent fortement le rayonnement solaire : la température peut dépasser 1 000 °C, sans effet notable sur un objet tant l'air est rare. Les aurores boréales y brillent et la Station spatiale internationale y orbite vers 400 km.</p>
                    <div className="layer-item__tags">
                      <span>Aurores boréales</span><span>ISS à 400 km</span><span>Air quasi absent</span>
                    </div>
                  </div>
                </div>
              </article>

              <article className="layer-item">
                <h4 className="layer-item__heading">
                  <button className="layer-item__trigger" type="button" aria-expanded="false" aria-controls="layer-panel-5" id="layer-trigger-5">
                    <span className="layer-item__num">05</span>
                    <span className="layer-item__name">Exosphère</span>
                    <span className="layer-item__alt">600 – 10 000 km</span>
                    <span className="layer-item__icon" aria-hidden="true">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M12 5V19M12 19L6 13M12 19L18 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    </span>
                  </button>
                </h4>
                <div className="layer-item__panel" id="layer-panel-5" role="region" aria-labelledby="layer-trigger-5">
                  <div className="layer-item__panel-inner">
                    <p>C'est la frontière floue avec l'espace : les particules y sont si dispersées que certaines échappent définitivement à la gravité terrestre. Cette couche s'étire sur des milliers de kilomètres, mais ne contient qu'une infime partie de la masse de l'air.</p>
                    <div className="layer-item__tags">
                      <span>Frontière de l'espace</span><span>Satellites</span><span>Gaz très dispersés</span>
                    </div>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </div>

        {/* Gallery */}
        <div className="air-gallery">
          <figure className="air-photo reveal">
            <div className="air-photo__media">
              <img src="/assets/photos/sky.jpg" alt="Ciel dégagé avec de fins nuages blancs éclairés par le soleil" loading="lazy" decoding="async" />
            </div>
            <figcaption className="air-photo__caption">
              <span className="air-photo__tag">Ciel</span>
              <span className="air-photo__title">Une mer de gaz au-dessus de nos têtes</span>
            </figcaption>
          </figure>
          <figure className="air-photo reveal">
            <div className="air-photo__media">
              <img src="/assets/photos/wind.jpg" alt="Herbes hautes et nuages poussés par le vent dans une prairie" loading="lazy" decoding="async" />
            </div>
            <figcaption className="air-photo__caption">
              <span className="air-photo__tag">Vent</span>
              <span className="air-photo__title">Le souffle qui transporte et disperse</span>
            </figcaption>
          </figure>
          <figure className="air-photo reveal">
            <div className="air-photo__media">
              <img src="/assets/photos/forest.jpg" alt="Lumière filtrant à travers la canopée d'une forêt dense" loading="lazy" decoding="async" />
            </div>
            <figcaption className="air-photo__caption">
              <span className="air-photo__tag">Forêts</span>
              <span className="air-photo__title">Les poumons verts qui régénèrent l'air</span>
            </figcaption>
          </figure>
        </div>

        <p className="air-outro reveal">
          <span className="air-outro__mark" aria-hidden="true">&ldquo;</span>
          L'air ne connaît pas de frontières : chaque émission voyage bien au-delà de
          l'endroit où elle naît. Le protéger, c'est protéger ce qui nous relie tous.
        </p>
      </div>
    </section>

    {/* COMPRENDRE / INTRO */}
    <section className="section section--intro" id="comprendre" aria-labelledby="comprendre-title">
      <div className="container">
        <div className="section-heading section-heading--split">
          <div>
            <p className="eyebrow reveal">
              <span className="eyebrow__line" aria-hidden="true"></span>
              <span>Comprendre</span>
            </p>
            <MagneticText as="h2" className="section-title reveal" id="comprendre-title" data-magnify>
              {"Une menace "}<span className="serif italic text-teal">invisible</span>,<br />{"des conséquences bien réelles."}
            </MagneticText>
          </div>
          <p className="section-lead reveal">
            La pollution atmosphérique désigne la présence dans l'air de substances
            nocives — gaz, particules, composés chimiques — en quantités qui nuisent
            à la santé humaine, aux écosystèmes et au climat.
          </p>
        </div>

        <div className="photo-strip reveal" aria-label="Galerie photo sur la pollution et l'air">
          <figure className="photo-card photo-card--large" data-tilt data-tilt-max="4">
            <div className="photo-card__media">
              <img src="/assets/photos/smog.jpg" alt="Brume de pollution au-dessus d'une ville au crépuscule" loading="lazy" decoding="async" />
              <div className="photo-card__overlay" aria-hidden="true"></div>
            </div>
            <figcaption className="photo-card__caption">
              <span className="photo-card__tag">Milieu urbain</span>
              <span className="photo-card__title">Le smog, visage visible de l'invisible</span>
            </figcaption>
          </figure>
          <figure className="photo-card" data-tilt data-tilt-max="5">
            <div className="photo-card__media">
              <img src="/assets/photos/industry.jpg" alt="Cheminées industrielles émettant de la fumée" loading="lazy" decoding="async" />
              <div className="photo-card__overlay" aria-hidden="true"></div>
            </div>
            <figcaption className="photo-card__caption">
              <span className="photo-card__tag">Émissions</span>
              <span className="photo-card__title">Sources industrielles</span>
            </figcaption>
          </figure>
          <figure className="photo-card" data-tilt data-tilt-max="5">
            <div className="photo-card__media">
              <img src="/assets/photos/nature.jpg" alt="Paysage naturel brumeux avec montagnes et forêt" loading="lazy" decoding="async" />
              <div className="photo-card__overlay" aria-hidden="true"></div>
            </div>
            <figcaption className="photo-card__caption">
              <span className="photo-card__tag">Contraste</span>
              <span className="photo-card__title">Ce que l'on veut préserver</span>
            </figcaption>
          </figure>
        </div>

        <div className="intro-grid">
          <div className="intro-visual live-air reveal" data-live-air data-live-state="loading" aria-busy="true">
            <div className="live-air__frame">
              <span className="live-air__glow" aria-hidden="true"></span>
              <span className="live-air__mesh" aria-hidden="true"></span>

              <header className="live-air__head">
                <div className="live-air__id">
                  <span className="live-air__pulse" aria-hidden="true"></span>
                  <span className="live-air__kicker">Air en direct</span>
                </div>
                <div className="live-air__tools">
                  <span className="live-air__provider">Open-Meteo · CAMS</span>
                  <button className="live-air__refresh" id="live-refresh" type="button" aria-label="Actualiser les mesures de qualité de l'air" title="Actualiser les mesures">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.34-5.66M20 4v4.5h-4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </button>
                </div>
              </header>

              <div className="live-air__station">
                <label className="live-air__station-label" htmlFor="live-city-select">Station</label>
                <div className="live-air__select-shell">
                  <select className="live-air__select" id="live-city-select" defaultValue="paris" aria-label="Choisir une ville pour les mesures en direct">
                    <option value="paris">Paris</option>
                    <option value="lyon">Lyon</option>
                    <option value="marseille">Marseille</option>
                    <option value="toulouse">Toulouse</option>
                    <option value="nice">Nice</option>
                    <option value="nantes">Nantes</option>
                    <option value="montpellier">Montpellier</option>
                    <option value="strasbourg">Strasbourg</option>
                    <option value="bordeaux">Bordeaux</option>
                    <option value="lille">Lille</option>
                    <option value="rennes">Rennes</option>
                    <option value="grenoble">Grenoble</option>
                  </select>
                  <svg className="live-air__chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </div>
                <span className="live-air__coords" id="live-coords">48.86° N · 2.35° E</span>
              </div>

              <div className="live-air__main">
                <div className="live-air__gauge" id="live-gauge" role="img" aria-label="Indice européen de qualité de l'air en cours de chargement">
                  <svg viewBox="0 0 180 180" aria-hidden="true">
                    <circle className="live-air__gauge-ticks" cx="90" cy="90" r="85" pathLength="72"/>
                    <circle className="live-air__gauge-track" cx="90" cy="90" r="70"/>
                    <circle className="live-air__gauge-arc" id="live-aqi-arc" cx="90" cy="90" r="70" pathLength="100"/>
                  </svg>
                  <div className="live-air__gauge-center">
                    <span className="live-air__aqi" id="live-aqi-value">—</span>
                    <span className="live-air__aqi-unit">indice européen</span>
                  </div>
                </div>

                <div className="live-air__reading">
                  <span className="live-air__micro">Qualité de l'air aujourd'hui</span>
                  <strong className="live-air__status" id="live-aqi-status">Chargement</strong>
                  <p className="live-air__status-line" data-live-status role="status" aria-live="polite">Connexion aux mesures en direct…</p>
                  <div className="live-air__legend" aria-hidden="true">
                    <span>Bon</span>
                    <span className="live-air__legend-bar"></span>
                    <span>Extrême</span>
                  </div>
                </div>
              </div>

              <div className="live-air__pollutants" aria-label="Concentrations mesurées des principaux polluants">
                <div className="live-air__pollutant" data-live-pollutant="pm25">
                  <div className="live-air__pollutant-top">
                    <span className="live-air__pollutant-name">PM<sub>2,5</sub></span>
                    <span className="live-air__pollutant-value"><b data-live-value="pm25">—</b><i>µg/m³</i></span>
                  </div>
                  <div className="live-air__bar" aria-hidden="true"><span className="live-air__bar-fill" data-live-bar="pm25"></span></div>
                  <div className="live-air__pollutant-foot">
                    <span data-live-level="pm25">—</span>
                    <span>réf. OMS · 15</span>
                  </div>
                </div>

                <div className="live-air__pollutant" data-live-pollutant="pm10">
                  <div className="live-air__pollutant-top">
                    <span className="live-air__pollutant-name">PM<sub>10</sub></span>
                    <span className="live-air__pollutant-value"><b data-live-value="pm10">—</b><i>µg/m³</i></span>
                  </div>
                  <div className="live-air__bar" aria-hidden="true"><span className="live-air__bar-fill" data-live-bar="pm10"></span></div>
                  <div className="live-air__pollutant-foot">
                    <span data-live-level="pm10">—</span>
                    <span>réf. OMS · 45</span>
                  </div>
                </div>

                <div className="live-air__pollutant" data-live-pollutant="no2">
                  <div className="live-air__pollutant-top">
                    <span className="live-air__pollutant-name">NO<sub>2</sub></span>
                    <span className="live-air__pollutant-value"><b data-live-value="no2">—</b><i>µg/m³</i></span>
                  </div>
                  <div className="live-air__bar" aria-hidden="true"><span className="live-air__bar-fill" data-live-bar="no2"></span></div>
                  <div className="live-air__pollutant-foot">
                    <span data-live-level="no2">—</span>
                    <span>réf. OMS · 25</span>
                  </div>
                </div>

                <div className="live-air__pollutant" data-live-pollutant="o3">
                  <div className="live-air__pollutant-top">
                    <span className="live-air__pollutant-name">O<sub>3</sub></span>
                    <span className="live-air__pollutant-value"><b data-live-value="o3">—</b><i>µg/m³</i></span>
                  </div>
                  <div className="live-air__bar" aria-hidden="true"><span className="live-air__bar-fill" data-live-bar="o3"></span></div>
                  <div className="live-air__pollutant-foot">
                    <span data-live-level="o3">—</span>
                    <span>réf. OMS · 100</span>
                  </div>
                </div>
              </div>

              <div className="live-air__trend">
                <div className="live-air__trend-head">
                  <span className="live-air__trend-title"><span className="live-air__trend-swatch" aria-hidden="true"></span>PM<sub>2,5</sub> · 24 dernières heures</span>
                  <span className="live-air__trend-range" id="live-trend-range">—</span>
                </div>
                <svg className="live-air__spark" id="live-sparkline" viewBox="0 0 520 96" role="img" aria-label="Évolution des particules fines en cours de chargement">
                  <defs>
                    <linearGradient id="liveSparkFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8fe7c4" stopOpacity="0.30"/>
                      <stop offset="100%" stopColor="#8fe7c4" stopOpacity="0"/>
                    </linearGradient>
                  </defs>
                  <g className="live-air__spark-grid" aria-hidden="true">
                    <line x1="6" y1="14" x2="514" y2="14"/>
                    <line x1="6" y1="42" x2="514" y2="42"/>
                    <line x1="6" y1="70" x2="514" y2="70"/>
                  </g>
                  <path id="live-spark-area" className="live-air__spark-area" d=""/>
                  <path id="live-spark-line" className="live-air__spark-line" d=""/>
                  <circle id="live-spark-dot" className="live-air__spark-dot" cx="0" cy="0" r="3.6"/>
                </svg>
                <div className="live-air__trend-axis" aria-hidden="true"><span>il y a 24 h</span><span>maintenant</span></div>
              </div>

              <footer className="live-air__foot">
                <p className="live-air__note">
                  <span className="live-air__note-mark" aria-hidden="true"></span>
                  <span>Ce que l'on ne voit pas nous affecte le plus.</span>
                </p>
                <p className="live-air__credit">Mesures : <a href="https://open-meteo.com/en/docs/air-quality-api" target="_blank" rel="noopener noreferrer">Open-Meteo · CAMS</a></p>
              </footer>
            </div>
          </div>

          <div className="intro-content reveal">
            <div className="source-list">
              <p className="source-list__title">D'où vient-elle ?</p>

              <article className="source-item">
                <div className="source-item__icon">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 17H19M7 17L8 11H16L17 17M9 11V8M15 11V8M6 20H18" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </div>
                <div className="source-item__body">
                  <h3 className="source-item__name">Transports</h3>
                  <p className="source-item__desc">Véhicules routiers, maritime et aérien émettent des oxydes d'azote et des particules fines.</p>
                </div>
                <span className="source-item__index" aria-hidden="true">01</span>
              </article>

              <article className="source-item">
                <div className="source-item__icon">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 21H21M5 21V9L10 5V21M10 9H14V21M14 13H19V21M7 12H8M7 15H8M16 16H17" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </div>
                <div className="source-item__body">
                  <h3 className="source-item__name">Industrie &amp; énergie</h3>
                  <p className="source-item__desc">La combustion fossile libère du dioxyde de soufre, des métaux lourds et des gaz à effet de serre.</p>
                </div>
                <span className="source-item__index" aria-hidden="true">02</span>
              </article>

              <article className="source-item">
                <div className="source-item__icon">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 21H21M6 21V11H10V21M14 21V7H18V21M8 8V6M8 4V4.01M16 4V3M16 1V1.01" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </div>
                <div className="source-item__body">
                  <h3 className="source-item__name">Chauffage résidentiel</h3>
                  <p className="source-item__desc">Le chauffage au bois et aux énergies fossiles est une source majeure de particules en hiver.</p>
                </div>
                <span className="source-item__index" aria-hidden="true">03</span>
              </article>

              <article className="source-item">
                <div className="source-item__icon">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 21C12 21 7 16 7 11C7 8.23858 9.23858 6 12 6C14.7614 6 17 8.23858 17 11C17 16 12 21 12 21Z" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M12 13C13.1046 13 14 12.1046 14 11C14 9.89543 13.1046 9 12 9C10.8954 9 10 9.89543 10 11C10 12.1046 10.8954 13 12 13Z" stroke="currentColor" strokeWidth="1.4"/><path d="M7 4C5 5 4 7 4 7M17 4C19 5 20 7 20 7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>
                </div>
                <div className="source-item__body">
                  <h3 className="source-item__name">Agriculture</h3>
                  <p className="source-item__desc">Les engrais et l'élevage libèrent de l'ammoniac, précurseur de particules secondaires.</p>
                </div>
                <span className="source-item__index" aria-hidden="true">04</span>
              </article>
            </div>

            <p className="intro-note">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{verticalAlign: '-2px', flexShrink: 0}}><circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.4"/><path d="M12 7V12L15 14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>
              <span>Ces sources se combinent et réagissent entre elles, créant un mélange complexe qui varie selon la météo, la saison et le lieu.</span>
            </p>
          </div>
        </div>
      </div>
    </section>

    {/* 3D MODEL */}
    <section className="section section--model" id="modele-3d" aria-labelledby="modele-title">
      <div className="container">
        <div className="model-layout">
          <div className="model-layout__content reveal">
            <p className="eyebrow">
              <span className="eyebrow__line" aria-hidden="true"></span>
              <span>Modèle 3D</span>
            </p>
            <MagneticText as="h2" className="section-title" id="modele-title" data-magnify>
              {"Voir la pollution "}<span className="serif italic text-teal">en trois dimensions</span>.
            </MagneticText>
            <p className="section-lead">
              Ce modèle interactif représente une atmosphère saturée de particules.
              Faites glisser pour explorer, et observez comment les polluants enveloppent
              la planète.
            </p>

            <div className="model-legend">
              <div className="model-legend__item">
                <span className="model-legend__dot" style={{'--dot': '#7dd3c0'}}></span>
                <span>Air / atmosphère</span>
              </div>
              <div className="model-legend__item">
                <span className="model-legend__dot" style={{'--dot': '#f59e0b'}}></span>
                <span>Particules fines (PM)</span>
              </div>
              <div className="model-legend__item">
                <span className="model-legend__dot" style={{'--dot': '#f07f6a'}}></span>
                <span>Zones de concentration</span>
              </div>
            </div>

            <div className="model-controls">
              <button className="chip-btn is-active" id="model-toggle-rotate" type="button" aria-pressed="true">
                <span className="chip-btn__dot" aria-hidden="true"></span>
                <span>Rotation auto</span>
              </button>
              <button className="chip-btn" id="model-toggle-particles" type="button" aria-pressed="true">
                <span className="chip-btn__dot" aria-hidden="true"></span>
                <span>Particules</span>
              </button>
            </div>

            <p className="model-note">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{verticalAlign: '-2px', flexShrink: 0}}><path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="currentColor" strokeWidth="1.4"/><path d="M8 12L11 15L16 9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
              <span>Astuce : cliquez et faites glisser le modèle pour l'explorer.</span>
            </p>
          </div>

          <div className="model-layout__visual reveal">
            <div className="model-stage" id="model-stage">
              <div className="model-stage__header">
                <div className="model-stage__title-wrap">
                  <span className="model-stage__kicker">Simulation visuelle</span>
                  <p className="model-stage__title">Atmosphère &amp; particules</p>
                </div>
                <div className="model-stage__live">
                  <span className="model-stage__live-dot" aria-hidden="true"></span>
                  <span>Live 3D</span>
                </div>
              </div>
              <div
                id="pollution-model"
                className="model-stage__canvas is-loading"
                data-model-state="loading"
                aria-busy="true"
                aria-label="Modèle 3D interactif montrant une sphère atmosphérique et des particules de pollution"
                role="img"
              >
                <div className="model-fallback" aria-hidden="true">
                  <span className="model-fallback__ring"></span>
                  <span className="model-fallback__note">Modèle 3D indisponible sur cet appareil (WebGL requis)</span>
                </div>
                <div className="model-loader" id="model-loader" role="status">
                  <span className="model-loader__spinner" aria-hidden="true"></span>
                  <span>Chargement du modèle…</span>
                </div>
              </div>
              <div className="model-stage__footer">
                <div className="model-stage__metric">
                  <span className="model-stage__metric-label">Particules simulées</span>
                  <span className="model-stage__metric-value" id="model-particle-count">--</span>
                </div>
                <div className="model-stage__metric">
                  <span className="model-stage__metric-label">Mode</span>
                  <span className="model-stage__metric-value">Interactif</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    {/* POLLUANTS */}
    <section className="section section--pollutants" id="polluants" aria-labelledby="polluants-title">
      <div className="container">
        <div className="section-heading section-heading--row">
          <div>
            <p className="eyebrow reveal">
              <span className="eyebrow__line" aria-hidden="true"></span>
              <span>Les polluants</span>
            </p>
            <MagneticText as="h2" className="section-title reveal" id="polluants-title" data-magnify>
              {"Les principaux "}<span className="serif italic text-teal">coupables</span>.
            </MagneticText>
          </div>
          <p className="section-lead reveal">
            Chaque polluant a ses sources, son comportement et ses effets propres.
            Cliquez sur un polluant pour en savoir plus.
          </p>
        </div>

        <div className="pollutant-layout reveal">
          <div className="pollutant-tabs" role="tablist" aria-label="Types de polluants">
            <button className="pollutant-tab is-active" role="tab" aria-selected="true" aria-controls="pollutant-panel" id="tab-pm25" data-pollutant="pm25">
              <span className="pollutant-tab__dot" style={{'--dot': '#d97706'}}></span>
              <span className="pollutant-tab__name">PM2.5</span>
              <span className="pollutant-tab__label">Particules fines</span>
            </button>
            <button className="pollutant-tab" role="tab" aria-selected="false" aria-controls="pollutant-panel" id="tab-no2" data-pollutant="no2" tabIndex="-1">
              <span className="pollutant-tab__dot" style={{'--dot': '#7c8f8a'}}></span>
              <span className="pollutant-tab__name">NO₂</span>
              <span className="pollutant-tab__label">Dioxyde d'azote</span>
            </button>
            <button className="pollutant-tab" role="tab" aria-selected="false" aria-controls="pollutant-panel" id="tab-o3" data-pollutant="o3" tabIndex="-1">
              <span className="pollutant-tab__dot" style={{'--dot': '#5aa7c8'}}></span>
              <span className="pollutant-tab__name">O₃</span>
              <span className="pollutant-tab__label">Ozone troposphérique</span>
            </button>
            <button className="pollutant-tab" role="tab" aria-selected="false" aria-controls="pollutant-panel" id="tab-so2" data-pollutant="so2" tabIndex="-1">
              <span className="pollutant-tab__dot" style={{'--dot': '#a78bba'}}></span>
              <span className="pollutant-tab__name">SO₂</span>
              <span className="pollutant-tab__label">Dioxyde de soufre</span>
            </button>
            <button className="pollutant-tab" role="tab" aria-selected="false" aria-controls="pollutant-panel" id="tab-co" data-pollutant="co" tabIndex="-1">
              <span className="pollutant-tab__dot" style={{'--dot': '#8a9a97'}}></span>
              <span className="pollutant-tab__name">CO</span>
              <span className="pollutant-tab__label">Monoxyde de carbone</span>
            </button>
          </div>

          <div className="pollutant-panel" role="tabpanel" id="pollutant-panel" aria-labelledby="tab-pm25" tabIndex="0">
            <div className="pollutant-panel__header">
              <div>
                <p className="pollutant-panel__formula" id="pol-formula">PM2.5</p>
                <h3 className="pollutant-panel__name" id="pol-name">Particules fines</h3>
              </div>
              <div className="pollutant-panel__badge" id="pol-badge">
                <span className="pollutant-panel__badge-dot" id="pol-badge-dot"></span>
                <span id="pol-badge-text">Très surveillé</span>
              </div>
            </div>

            <p className="pollutant-panel__desc" id="pol-desc">
              Des particules microscopiques d'un diamètre inférieur à 2,5 micromètres — environ 30 fois plus fines qu'un cheveu. Elles pénètrent profondément dans les poumons et peuvent atteindre la circulation sanguine.
            </p>

            <div className="pollutant-panel__grid">
              <div className="pol-fact">
                <p className="pol-fact__label">Sources principales</p>
                <p className="pol-fact__value" id="pol-sources">Trafic routier, chauffage au bois, industrie, incendies</p>
              </div>
              <div className="pol-fact">
                <p className="pol-fact__label">Effet sur la santé</p>
                <p className="pol-fact__value" id="pol-health">Maladies cardiovasculaires, respiratoires, cancers</p>
              </div>
              <div className="pol-fact">
                <p className="pol-fact__label">Particularité</p>
                <p className="pol-fact__value" id="pol-note">Le polluant le plus dangereux pour la santé à l'échelle mondiale.</p>
              </div>
            </div>

            <div className="pollutant-panel__meter">
              <div className="pollutant-panel__meter-top">
                <span className="pol-fact__label">Niveau de dangerosité</span>
                <span className="pollutant-panel__meter-value" id="pol-level-text">Élevé</span>
              </div>
              <div className="pollutant-panel__meter-track" aria-hidden="true">
                <span className="pollutant-panel__meter-fill" id="pol-meter" style={{width: '88%'}}></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    {/* IMPACTS / STATS */}
    <section className="section section--impact" id="impacts" aria-labelledby="impacts-title">
      <div className="container">
        <div className="section-heading section-heading--split section-heading--split-wide">
          <div>
            <p className="eyebrow reveal">
              <span className="eyebrow__line" aria-hidden="true"></span>
              <span>Les impacts</span>
            </p>
            <MagneticText as="h2" className="section-title reveal" id="impacts-title" data-magnify>
              {"Un coût humain "}<span className="serif italic text-teal">considérable</span>.
            </MagneticText>
          </div>
          <p className="section-lead reveal">
            La pollution de l'air ne se limite pas à l'environnement. Elle affecte
            notre santé, notre espérance de vie et la qualité de vie de milliards de personnes.
          </p>
        </div>

        <div className="stats-grid">
          <article className="stat-card reveal">
            <div className="stat-card__top">
              <p className="stat-card__icon" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M12 21C16.9706 21 21 16.9706 21 12C21 7.02944 16.9706 3 12 3C7.02944 3 3 7.02944 3 12C3 16.9706 7.02944 21 12 21Z" stroke="currentColor" strokeWidth="1.4"/><path d="M8 14C8 14 9.5 16 12 16C14.5 16 16 14 16 14M9 9H9.01M15 9H15.01" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>
              </p>
              <p className="stat-card__tag">Santé</p>
            </div>
            <p className="stat-card__number">
              <span className="counter" data-target="8.1" data-decimals="1" data-suffix="M">0</span>
            </p>
            <p className="stat-card__label">de décès prématurés par an sont liés à la pollution de l'air dans le monde.</p>
            <p className="stat-card__source">Source : HEI, <em>State of Global Air 2024</em> (données 2021)</p>
          </article>

          <article className="stat-card reveal">
            <div className="stat-card__top">
              <p className="stat-card__icon" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M12 3V5M12 19V21M5 12H3M21 12H19M7.05 7.05L5.64 5.64M18.36 18.36L16.95 16.95M7.05 16.95L5.64 18.36M18.36 5.64L16.95 7.05" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/><circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.4"/></svg>
              </p>
              <p className="stat-card__tag">Population</p>
            </div>
            <p className="stat-card__number">
              <span className="counter" data-target="99" data-decimals="0" data-suffix="%">0</span>
            </p>
            <p className="stat-card__label">de la population mondiale est exposée à un air dépassant les recommandations de l'OMS.</p>
            <p className="stat-card__source">Source : OMS, fiche « Pollution de l’air ambiant », 2026 (données 2023)</p>
          </article>

          <article className="stat-card reveal">
            <div className="stat-card__top">
              <p className="stat-card__icon" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M3 16L8 11L12 15L16 9L21 14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M3 20H21" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>
              </p>
              <p className="stat-card__tag">Économie</p>
            </div>
            <p className="stat-card__number">
              <span className="counter" data-target="8.1" data-decimals="1" data-suffix=" T$">0</span>
            </p>
            <p className="stat-card__label">coût économique annuel estimé, soit environ 6,1 % du PIB mondial.</p>
            <p className="stat-card__source">Source : Banque mondiale, 2022 (données 2019)</p>
          </article>
        </div>

        <div className="impact-panels">
          <div className="impact-panels__visual reveal" aria-hidden="true">
            <div className="breath-visual">
              <div className="breath-visual__rings">
                <span className="breath-ring breath-ring--1"></span>
                <span className="breath-ring breath-ring--2"></span>
                <span className="breath-ring breath-ring--3"></span>
                <span className="breath-ring breath-ring--4"></span>
                <span className="breath-ring breath-ring--core"></span>
              </div>
              <div className="breath-visual__label breath-visual__label--tl">
                <span className="breath-visual__label-line"></span>
                <span>Cerveau</span>
              </div>
              <div className="breath-visual__label breath-visual__label--tr">
                <span className="breath-visual__label-line"></span>
                <span>Cœur</span>
              </div>
              <div className="breath-visual__label breath-visual__label--bl">
                <span className="breath-visual__label-line"></span>
                <span>Poumons</span>
              </div>
              <div className="breath-visual__label breath-visual__label--br">
                <span className="breath-visual__label-line"></span>
                <span>Sang</span>
              </div>
              <p className="breath-visual__caption">Tout le corps est concerné.</p>
            </div>
          </div>

          <div className="impact-list reveal">
            <article className="impact-item">
              <div className="impact-item__marker">
                <span className="impact-item__num">01</span>
              </div>
              <div className="impact-item__body">
                <h3 className="impact-item__title">Santé respiratoire &amp; cardiovasculaire</h3>
                <p className="impact-item__text">L'exposition aux particules fines aggrave l'asthme, provoque des bronchites, augmente le risque d'AVC et d'infarctus.</p>
              </div>
            </article>
            <article className="impact-item">
              <div className="impact-item__marker">
                <span className="impact-item__num">02</span>
              </div>
              <div className="impact-item__body">
                <h3 className="impact-item__title">Développement de l'enfant</h3>
                <p className="impact-item__text">L'air pollué affecte le développement pulmonaire des enfants et est associé à des troubles cognitifs et à des naissances prématurées.</p>
              </div>
            </article>
            <article className="impact-item">
              <div className="impact-item__marker">
                <span className="impact-item__num">03</span>
              </div>
              <div className="impact-item__body">
                <h3 className="impact-item__title">Écosystèmes &amp; biodiversité</h3>
                <p className="impact-item__text">Les dépôts acides et l'ozone abîment les forêts, les cultures et les sols, fragilisant des écosystèmes entiers.</p>
              </div>
            </article>
            <article className="impact-item">
              <div className="impact-item__marker">
                <span className="impact-item__num">04</span>
              </div>
              <div className="impact-item__body">
                <h3 className="impact-item__title">Climat</h3>
                <p className="impact-item__text">Certains polluants comme le carbone suie ou l'ozone réchauffent l'atmosphère, liant directement qualité de l'air et changement climatique.</p>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>

    {/* DONNÉES / DATA STORYTELLING */}
    <section className="section section--data" id="donnees" aria-labelledby="donnees-title">
      <div className="container">
        <div className="section-heading section-heading--split section-heading--split-wide">
          <div>
            <p className="eyebrow reveal">
              <span className="eyebrow__line" aria-hidden="true"></span>
              <span>Les données</span>
            </p>
            <MagneticText as="h2" className="section-title reveal" id="donnees-title" data-magnify>
              {"Ce que disent "}<span className="serif italic text-teal">les chiffres</span>.
            </MagneticText>
          </div>
          <p className="section-lead reveal">
            Derrière chaque respiration, des mesures. Trois lectures interactives pour voir où se
            concentre la pollution, jusqu’où les particules descendent dans le corps et ce qu’elles
            coûtent aux sociétés.
          </p>
        </div>
        <DataStory />
      </div>
    </section>

    {/* AQI / LIVE QUALITY CHECKER */}
    <section className="section section--aqi" id="qualite" aria-labelledby="aqi-title">
      <div className="container">
        <div className="aqi-layout">
          <div className="aqi-intro reveal">
            <p className="eyebrow">
              <span className="eyebrow__line" aria-hidden="true"></span>
              <span>Indice de qualité</span>
            </p>
            <MagneticText as="h2" className="section-title" id="aqi-title" data-magnify>
              {"Lire la qualité "}<span className="serif italic text-teal">{"de l'air"}</span>.
            </MagneticText>
            <p className="section-lead">
              L'indice de qualité de l'air (IQA) traduit des mesures complexes en un repère simple.
              Explorez les niveaux pour comprendre ce qu'ils signifient au quotidien.
            </p>
            <p className="aqi-note">
              <span className="aqi-note__icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.4"/><path d="M12 7V12L14.5 14.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>
              </span>
              <span>Outil pédagogique inspiré de l’indice américain (IQA 0–300), qui ne remplace pas les indices officiels. Pour les données en temps réel, consultez les services de votre région.</span>
            </p>
          </div>

          <div className="aqi-card reveal" aria-live="polite">
            <div className="aqi-card__top">
              <p className="aqi-card__label">Niveau sélectionné <span className="aqi-card__range" id="aqi-range">Indice 0 – 50</span></p>
              <div className="aqi-scale" role="radiogroup" aria-label="Sélectionner un niveau de qualité de l'air">
                <button className="aqi-scale__btn is-active" role="radio" aria-checked="true" data-aqi="good" aria-label="Bon, indice 0 à 50" style={{'--c': '#5fbf8f'}}><span>Bon</span></button>
                <button className="aqi-scale__btn" role="radio" aria-checked="false" data-aqi="moderate" aria-label="Modéré, indice 51 à 100" style={{'--c': '#d4b24a'}}><span>Modéré</span></button>
                <button className="aqi-scale__btn" role="radio" aria-checked="false" data-aqi="sensitive" aria-label="Groupes sensibles, indice 101 à 150" style={{'--c': '#e09a4a'}}><span>Groupes sensibles</span></button>
                <button className="aqi-scale__btn" role="radio" aria-checked="false" data-aqi="unhealthy" aria-label="Mauvais, indice 151 à 200" style={{'--c': '#dc6a5a'}}><span>Mauvais</span></button>
                <button className="aqi-scale__btn" role="radio" aria-checked="false" data-aqi="veryunhealthy" aria-label="Très mauvais, indice 201 à 300" style={{'--c': '#a05a7a'}}><span>Très mauvais</span></button>
              </div>
            </div>

            <div className="aqi-card__reading">
              <div className="aqi-gauge" aria-hidden="true">
                <svg className="aqi-gauge__svg" viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#5fbf8f"/>
                      <stop offset="25%" stopColor="#d4b24a"/>
                      <stop offset="50%" stopColor="#e09a4a"/>
                      <stop offset="75%" stopColor="#dc6a5a"/>
                      <stop offset="100%" stopColor="#a05a7a"/>
                    </linearGradient>
                  </defs>
                  <path className="aqi-gauge__track" d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="#e6eeec" strokeWidth="10" strokeLinecap="round"/>
                  <path id="aqi-gauge-fill" d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="url(#gaugeGrad)" strokeWidth="10" strokeLinecap="round" strokeDasharray="251.3" strokeDashoffset="216.1" className="aqi-gauge__fill"/>
                  <g id="aqi-gauge-needle" className="aqi-gauge__needle" style={{transform: 'rotate(-57.6deg)', transformOrigin: '100px 100px'}}>
                    <line className="aqi-gauge__needle-line" x1="100" y1="100" x2="100" y2="38" stroke="#2a3f3b" strokeWidth="2" strokeLinecap="round"/>
                    <circle className="aqi-gauge__needle-cap" cx="100" cy="100" r="5" fill="#f6f8f6" stroke="#2a3f3b" strokeWidth="2"/>
                  </g>
                </svg>
                <div className="aqi-gauge__value-wrap">
                  <span className="aqi-gauge__unit">IQA</span>
                  <span className="aqi-gauge__value" id="aqi-value">42</span>
                </div>
              </div>

              <div className="aqi-card__info">
                <p className="aqi-card__status" id="aqi-status">
                  <span className="aqi-card__status-dot" id="aqi-status-dot"></span>
                  <span id="aqi-status-text">Bon</span>
                </p>
                <p className="aqi-card__message" id="aqi-message">
                  L'air est de bonne qualité. C'est le moment idéal pour profiter des activités en plein air.
                </p>
                <div className="aqi-card__advice">
                  <p className="aqi-card__advice-label">Recommandation</p>
                  <p className="aqi-card__advice-text" id="aqi-advice">Aucune précaution particulière. Aérez votre logement et profitez de l'extérieur.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    {/* PARCOURS / SCROLLYTELLING */}
    <ParticleJourney />

    {/* AGIR / SOLUTIONS */}
    <section className="section section--act" id="agir" aria-labelledby="agir-title">
      <div className="container">
        <div className="section-heading section-heading--center">
          <p className="eyebrow reveal">
            <span className="eyebrow__line" aria-hidden="true"></span>
            <span>Agir</span>
            <span className="eyebrow__line" aria-hidden="true"></span>
          </p>
          <MagneticText as="h2" className="section-title reveal" id="agir-title" data-magnify>
            {"Chacun peut "}<span className="serif italic text-teal">faire la différence</span>.
          </MagneticText>
          <p className="section-lead reveal">
            Des gestes simples, à l'échelle individuelle et collective, permettent de réduire
            la pollution et de protéger notre santé.
          </p>
        </div>

        <div className="act-grid">
          <article className="act-card reveal">
            <div className="act-card__visual" aria-hidden="true">
              <div className="act-card__icon-wrap">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none"><path d="M12 22C12 22 17 18 17 13V6L12 3L7 6V13C7 18 12 22 12 22Z" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/><path d="M9 12L11 14L15 10" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </div>
              <span className="act-card__num">01</span>
            </div>
            <div className="act-card__body">
              <p className="act-card__tag">Au quotidien</p>
              <h3 className="act-card__title">Repenser ses déplacements</h3>
              <p className="act-card__text">Privilégier la marche, le vélo, les transports en commun ou le covoiturage réduit directement les émissions à la source.</p>
            </div>
          </article>

          <article className="act-card reveal">
            <div className="act-card__visual" aria-hidden="true">
              <div className="act-card__icon-wrap">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none"><path d="M13 2L4 14H12L11 22L20 10H12L13 2Z" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </div>
              <span className="act-card__num">02</span>
            </div>
            <div className="act-card__body">
              <p className="act-card__tag">Chez soi</p>
              <h3 className="act-card__title">Mieux consommer l'énergie</h3>
              <p className="act-card__text">Isoler son logement, baisser le chauffage d'un degré et choisir des énergies moins polluantes limite les émissions domestiques.</p>
            </div>
          </article>

          <article className="act-card reveal">
            <div className="act-card__visual" aria-hidden="true">
              <div className="act-card__icon-wrap">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none"><path d="M12 21C16.9706 21 21 16.9706 21 12C21 7.02944 16.9706 3 12 3C7.02944 3 3 7.02944 3 12C3 16.9706 7.02944 21 12 21Z" stroke="currentColor" strokeWidth="1.3"/><path d="M3.5 9H20.5M3.5 15H20.5" stroke="currentColor" strokeWidth="1.3"/><path d="M11 3C9 5.5 8 8.5 8 12C8 15.5 9 18.5 11 21M13 3C15 5.5 16 8.5 16 12C16 15.5 15 18.5 13 21" stroke="currentColor" strokeWidth="1.3"/></svg>
              </div>
              <span className="act-card__num">03</span>
            </div>
            <div className="act-card__body">
              <p className="act-card__tag">Collectif</p>
              <h3 className="act-card__title">Soutenir les politiques locales</h3>
              <p className="act-card__text">Zones à faibles émissions, végétalisation, transports propres : les choix collectifs transforment durablement la qualité de l'air.</p>
            </div>
          </article>
        </div>

        <div className="act-pledge reveal">
          <div className="act-pledge__inner">
            <div className="act-pledge__text">
              <p className="act-pledge__eyebrow">Un engagement simple</p>
              <MagneticText as="h3" className="act-pledge__title">{"Respirer mieux commence "}<span className="serif italic">{"aujourd'hui"}</span>.</MagneticText>
              <p className="act-pledge__desc">Choisissez un geste à adopter cette semaine. Les petits changements, répétés, font une vraie différence.</p>
            </div>
            <div className="act-pledge__actions">
              <div className="pledge-picker" id="pledge-picker">
                <label className="pledge-option">
                  <input type="checkbox" name="pledge" value="walk" />
                  <span className="pledge-option__box" aria-hidden="true">
                    <svg width="12" height="10" viewBox="0 0 12 10" fill="none"><path d="M1 5L4.5 8.5L11 1" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </span>
                  <span className="pledge-option__text">Marcher ou pédaler pour un trajet court</span>
                </label>
                <label className="pledge-option">
                  <input type="checkbox" name="pledge" value="air" />
                  <span className="pledge-option__box" aria-hidden="true">
                    <svg width="12" height="10" viewBox="0 0 12 10" fill="none"><path d="M1 5L4.5 8.5L11 1" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </span>
                  <span className="pledge-option__text">Aérer mon logement aux bonnes heures</span>
                </label>
                <label className="pledge-option">
                  <input type="checkbox" name="pledge" value="energy" />
                  <span className="pledge-option__box" aria-hidden="true">
                    <svg width="12" height="10" viewBox="0 0 12 10" fill="none"><path d="M1 5L4.5 8.5L11 1" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </span>
                  <span className="pledge-option__text">Réduire mon chauffage d'un degré</span>
                </label>
                <label className="pledge-option">
                  <input type="checkbox" name="pledge" value="share" />
                  <span className="pledge-option__box" aria-hidden="true">
                    <svg width="12" height="10" viewBox="0 0 12 10" fill="none"><path d="M1 5L4.5 8.5L11 1" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </span>
                  <span className="pledge-option__text">Partager l'information autour de moi</span>
                </label>
              </div>
              <div className="pledge-result" id="pledge-result" aria-live="polite">
                <p className="pledge-result__text"><span id="pledge-count">0</span> <span id="pledge-label">geste sélectionné</span></p>
                <p className="pledge-result__message" id="pledge-message">Chaque geste compte. Lequel ferez-vous en premier ?</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    {/* CLOSING QUOTE / BANNER */}
    <section className="closing" aria-label="Message de conclusion">
      <div className="container closing__inner">
        <div className="closing__mark" aria-hidden="true">
          <svg width="44" height="44" viewBox="0 0 24 24" fill="none"><path d="M7 17H4V12C4 8.5 5.5 6.5 9 5L10 7C8.5 7.8 7.8 8.8 7.7 10H10V17H7ZM17 17H14V12C14 8.5 15.5 6.5 19 5L20 7C18.5 7.8 17.8 8.8 17.7 10H20V17H17Z" fill="currentColor" opacity="0.25"/></svg>
        </div>
        <p className="closing__quote reveal" data-magnify>
          L'air pur n'est pas un luxe. C'est un <span className="serif italic">droit fondamental</span>.
        </p>
        <p className="closing__sub reveal">Protéger la qualité de l'air, c'est protéger la vie elle-même.</p>
      </div>
    </section>
  </main>

  {/* FOOTER */}
  <footer className="site-footer" id="footer">
    <div className="container">
      <div className="footer__top">
        <div className="footer__brand-col">
          <div className="footer__brand">
            <span className="footer__brand-mark" aria-hidden="true">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="4" fill="currentColor" opacity="0.9"/>
                <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1" opacity="0.45"/>
                <path d="M12 2V4.5M12 19.5V22M2 12H4.5M19.5 12H22" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.45"/>
              </svg>
            </span>
            <span className="footer__brand-name">airclair</span>
          </div>
          <p className="footer__tagline">Un projet éducatif pour comprendre la pollution de l'air et agir, ensemble, pour un air plus sain.</p>
          <div className="footer__socials">
            <a className="footer__social-link" href="https://www.who.int/health-topics/air-pollution" target="_blank" rel="noopener noreferrer" aria-label="OMS - Pollution de l'air (ouvre un nouvel onglet)">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.4"/><path d="M3.5 9H20.5M3.5 15H20.5" stroke="currentColor" strokeWidth="1.4"/><path d="M11 3C9 5.5 8 8.5 8 12C8 15.5 9 18.5 11 21M13 3C15 5.5 16 8.5 16 12C16 15.5 15 18.5 13 21" stroke="currentColor" strokeWidth="1.4"/></svg>
            </a>
            <a className="footer__social-link" href="https://www.unep.org/explore-topics/air" target="_blank" rel="noopener noreferrer" aria-label="UNEP - Air (ouvre un nouvel onglet)">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3C7.5 3 4 7 4 11C4 15.5 7.5 19 11 21C11 18 10 16 10 14C10 11.5 11.5 10 14 10C16 10 17.5 11 18 12.5C19.2 11 20 9 20 7C20 4.5 18 3 16 3C14.5 3 13.2 3.8 12.5 5C12 3.8 11 3 9.5 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </a>
          </div>
        </div>

        <div className="footer__nav-col">
          <p className="footer__nav-label">Explorer</p>
          <ul className="footer__nav">
            <li><a href="#air">L'air</a></li>
            <li><a href="#comprendre">Comprendre</a></li>
            <li><a href="#modele-3d">Modèle 3D</a></li>
            <li><a href="#polluants">Les polluants</a></li>
            <li><a href="#impacts">Les impacts</a></li>
            <li><a href="#donnees">Les données</a></li>
            <li><a href="#qualite">Indice de qualité</a></li>
            <li><a href="#parcours">Le voyage d’une particule</a></li>
            <li><a href="#agir">Agir</a></li>
          </ul>
        </div>

        <div className="footer__nav-col">
          <p className="footer__nav-label">Ressources</p>
          <ul className="footer__nav">
            <li><a href="https://www.who.int/health-topics/air-pollution" target="_blank" rel="noopener noreferrer">OMS — Air pollution</a></li>
            <li><a href="https://www.eea.europa.eu/en/topics/in-depth/air-pollution" target="_blank" rel="noopener noreferrer">Agence européenne (AEE)</a></li>
            <li><a href="https://www.iqair.com/" target="_blank" rel="noopener noreferrer">IQAir — Qualité de l'air</a></li>
          </ul>
        </div>

        <div className="footer__nav-col">
          <p className="footer__nav-label">Le projet</p>
          <p className="footer__project-note">Site éducatif conçu pour sensibiliser à la pollution atmosphérique. Les données citées proviennent d’organismes internationaux reconnus (OMS, HEI, AEE, Banque mondiale, IQAir). Photographies&nbsp;: NASA &amp; Unsplash.</p>
          <div className="footer__actions">
            <a className="footer__top-link" href="#accueil">
              <span>Retour en haut</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 19V5M12 5L6 11M12 5L18 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </a>
            <button className="footer__replay" id="replay-intro" type="button" title="Rejouer l’animation d’introduction">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 5V11H11M5.6 11A8 8 0 1 1 8 18.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
              <span>Revoir l’introduction</span>
            </button>
          </div>
        </div>
      </div>

      <div className="footer__bottom">
        <p className="footer__copy">&copy; 2026 Airclair. Projet éducatif &mdash; pour un air plus sain.</p>
        <p className="footer__credit">Développeurs&nbsp;: <strong>Ziyad Zhairi</strong> &amp; <strong>Adam</strong></p>
      </div>
    </div>
  </footer>
    </>
  )
}

