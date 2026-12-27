import { useEffect, useRef, useState } from 'react'

const STEPS = [
  {
    id: 'emission',
    kicker: 'Émission',
    title: 'Tout commence par une combustion',
    text: "Transports, chauffage au bois, industrie, agriculture : dès qu’on brûle un carburant ou travaille un sol, des gaz et des particules s’échappent dans l’air.",
    factValue: '4 familles',
    factLabel: 'de sources majeures — transports, industrie, chauffage résidentiel, agriculture.',
  },
  {
    id: 'transformation',
    kicker: 'Transformation',
    title: 'Dans l’air, rien ne reste tel quel',
    text: "Sous l’effet du soleil et de la chaleur, les gaz émis — oxydes d’azote, dioxyde de soufre, ammoniac, composés organiques volatils — réagissent entre eux et forment des particules secondaires et de l’ozone.",
    factValue: 'PM2,5 secondaires',
    factLabel: 'une part majeure des particules fines naît dans l’atmosphère, pas seulement à la sortie d’une cheminée.',
  },
  {
    id: 'transport',
    kicker: 'Transport',
    title: 'Le vent ne connaît pas de frontières',
    text: "Poussées par les vents, les particules fines et leurs précurseurs voyagent sur des centaines ou des milliers de kilomètres. La pollution d’une région devient celle de ses voisins.",
    factValue: 'Sans frontières',
    factLabel: 'l’air transporte les polluants bien au-delà de leur point d’émission.',
  },
  {
    id: 'inhalation',
    kicker: 'Inhalation',
    title: 'Franchir les défenses naturelles',
    text: "Le nez et les voies respiratoires filtrent les plus grosses particules. Les plus fines, les PM2,5, descendent jusqu’aux alvéoles pulmonaires et peuvent traverser la paroi des poumons pour rejoindre le sang.",
    factValue: '2,5 µm',
    factLabel: 'au maximum — environ 30 fois plus fin qu’un cheveu : de quoi atteindre le sang.',
  },
  {
    id: 'impact',
    kicker: 'Impact',
    title: 'Du corps aux populations',
    text: "L’inflammation abîme les poumons, le cœur, les vaisseaux et le cerveau. À l’échelle d’un pays, cela se traduit par des maladies chroniques, des hospitalisations et des décès prématurés.",
    factValue: '8,1 M',
    factLabel: 'de décès prématurés liés à la pollution de l’air dans le monde en 2021 (HEI, State of Global Air 2024).',
  },
  {
    id: 'action',
    kicker: 'Action',
    title: 'Chaque levier compte',
    text: "Réduire les émissions à la source — transports propres, logements isolés, énergies renouvelables, villes plus vertes — améliore aussitôt la qualité de l’air et la santé. Les politiques publiques fonctionnent : continuons.",
    factValue: '−45 %',
    factLabel: 'de décès attribuables aux PM2,5 dans l’UE entre 2005 et 2022 (AEE, 2024) : agir porte ses fruits.',
  },
]

function JourneyScene({ active }) {
  return (
    <svg className="jscene" viewBox="0 0 520 400" role="img" aria-label={`Illustration : ${STEPS[active].kicker}`}>
      <defs>
        <radialGradient id="jGlowMint" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#8fe7c4" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#8fe7c4" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="jGlowCopper" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#e9a468" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#e9a468" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="jSky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#83b9e8" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#8fe7c4" stopOpacity="0.75" />
        </linearGradient>
      </defs>

      {/* 0 — ÉMISSION */}
      <g className={`jlayer jlayer--0${active === 0 ? ' is-on' : ''}`}>
        <circle cx="150" cy="112" r="120" fill="url(#jGlowCopper)" opacity="0.45" />
        <line x1="36" y1="318" x2="484" y2="318" stroke="#f5f0e4" strokeOpacity="0.22" strokeWidth="1.5" />
        {/* Usine */}
        <path d="M88 318 V232 H132 V258 H166 V222 H214 V318 Z" fill="#12332b" stroke="#f5f0e4" strokeOpacity="0.4" strokeWidth="1.5" />
        <rect x="112" y="150" width="26" height="82" fill="#12332b" stroke="#8fe7c4" strokeOpacity="0.65" strokeWidth="1.5" />
        <rect x="164" y="178" width="20" height="44" fill="#12332b" stroke="#8fe7c4" strokeOpacity="0.5" strokeWidth="1.5" />
        <path d="M98 262 H122 M98 280 H122 M142 280 H158 M180 250 H200" stroke="#8fe7c4" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
        <g className="j-puffs">
          <circle className="j-puff j-puff--1" cx="125" cy="140" r="11" fill="#f5f0e4" opacity="0.5" />
          <circle className="j-puff j-puff--2" cx="125" cy="140" r="16" fill="#f5f0e4" opacity="0.35" />
          <circle className="j-puff j-puff--3" cx="125" cy="140" r="9" fill="#e9a468" opacity="0.55" />
          <circle className="j-puff j-puff--4" cx="174" cy="168" r="8" fill="#f5f0e4" opacity="0.35" />
        </g>
        {/* Maison */}
        <path d="M232 318 V276 H282 V318 Z" fill="#12332b" stroke="#f5f0e4" strokeOpacity="0.35" strokeWidth="1.5" />
        <path d="M226 278 L257 252 L288 278" fill="none" stroke="#e9a468" strokeOpacity="0.8" strokeWidth="1.8" strokeLinejoin="round" />
        <rect x="268" y="240" width="10" height="26" fill="#12332b" stroke="#f5f0e4" strokeOpacity="0.35" strokeWidth="1.4" />
        <rect x="250" y="290" width="14" height="16" fill="#e9a468" fillOpacity="0.55" />
        <circle className="j-puff j-puff--4" cx="273" cy="232" r="7" fill="#f5f0e4" opacity="0.4" />
        {/* Voiture */}
        <g className="j-car">
          <path d="M330 300 H452 C462 300 466 292 456 286 L436 276 H378 L358 286 H326 C318 288 320 300 330 300 Z" fill="#12332b" stroke="#f5f0e4" strokeOpacity="0.55" strokeWidth="1.6" />
          <path d="M384 278 L370 288 H402 V278 Z M410 278 V288 H430 L418 278 Z" fill="#83b9e8" fillOpacity="0.5" />
          <circle cx="348" cy="301" r="12" fill="#0c241e" stroke="#8fe7c4" strokeOpacity="0.8" strokeWidth="2" />
          <circle cx="440" cy="301" r="12" fill="#0c241e" stroke="#8fe7c4" strokeOpacity="0.8" strokeWidth="2" />
        </g>
        <g className="j-exhaust">
          <circle className="j-puff j-puff--2" cx="474" cy="292" r="6" fill="#e9a468" opacity="0.5" />
          <circle className="j-puff j-puff--3" cx="474" cy="292" r="9" fill="#e9a468" opacity="0.32" />
        </g>
        <g fill="#e9a468">
          <circle className="j-rise j-rise--1" cx="300" cy="244" r="2.6" />
          <circle className="j-rise j-rise--2" cx="328" cy="228" r="2" />
          <circle className="j-rise j-rise--3" cx="354" cy="248" r="3" />
        </g>
        <text x="88" y="352" className="jlabel">Industrie &amp; chauffage</text>
        <text x="330" y="352" className="jlabel">Transports</text>
      </g>

      {/* 1 — TRANSFORMATION */}
      <g className={`jlayer jlayer--1${active === 1 ? ' is-on' : ''}`}>
        <circle cx="434" cy="76" r="92" fill="url(#jGlowCopper)" opacity="0.55" />
        <g className="j-sun">
          <circle cx="434" cy="76" r="26" fill="#e9a468" fillOpacity="0.9" />
          <g stroke="#e9a468" strokeWidth="2" strokeLinecap="round" opacity="0.7">
            <line x1="434" y1="24" x2="434" y2="36" />
            <line x1="434" y1="116" x2="434" y2="128" />
            <line x1="382" y1="76" x2="394" y2="76" />
            <line x1="474" y1="76" x2="486" y2="76" />
            <line x1="397" y1="39" x2="406" y2="48" />
            <line x1="462" y1="104" x2="471" y2="113" />
            <line x1="471" y1="39" x2="462" y2="48" />
            <line x1="406" y1="104" x2="397" y2="113" />
          </g>
        </g>

        <g className="j-gas">
          <g className="j-gas__node j-gas__node--1">
            <circle cx="86" cy="112" r="30" fill="#12332b" stroke="#83b9e8" strokeWidth="1.6" />
            <text x="86" y="117" textAnchor="middle" className="jformula">NOₓ</text>
          </g>
          <g className="j-gas__node j-gas__node--2">
            <circle cx="76" cy="226" r="30" fill="#12332b" stroke="#8fe7c4" strokeWidth="1.6" />
            <text x="76" y="231" textAnchor="middle" className="jformula">SO₂</text>
          </g>
          <g className="j-gas__node j-gas__node--3">
            <circle cx="132" cy="322" r="30" fill="#12332b" stroke="#e9a468" strokeWidth="1.6" />
            <text x="132" y="327" textAnchor="middle" className="jformula">NH₃</text>
          </g>
          <g className="j-gas__node j-gas__node--4">
            <circle cx="214" cy="100" r="27" fill="#12332b" stroke="#c7b5f0" strokeWidth="1.6" />
            <text x="214" y="105" textAnchor="middle" className="jformula">COV</text>
          </g>
        </g>

        <g className="j-flowlines" fill="none" stroke="#8fe7c4" strokeOpacity="0.6" strokeWidth="1.6" strokeDasharray="5 9" strokeLinecap="round">
          <path className="j-flow j-flow--1" d="M116 126 C184 142 220 170 262 190" />
          <path className="j-flow j-flow--2" d="M106 224 C166 220 210 208 252 204" />
          <path className="j-flow j-flow--3" d="M158 306 C214 280 248 250 272 226" />
          <path className="j-flow j-flow--4" d="M240 108 C270 132 288 160 296 182" />
        </g>

        <g className="j-cluster">
          <circle cx="334" cy="212" r="74" fill="url(#jGlowMint)" opacity="0.7" />
          <circle cx="334" cy="212" r="58" fill="none" stroke="#e9a468" strokeOpacity="0.75" strokeWidth="1.6" strokeDasharray="3 7" className="j-spin" />
          <g fill="#e9a468">
            <circle className="j-float j-float--1" cx="312" cy="194" r="5" />
            <circle className="j-float j-float--2" cx="342" cy="186" r="3.6" />
            <circle className="j-float j-float--3" cx="356" cy="212" r="5.4" />
            <circle className="j-float j-float--4" cx="330" cy="224" r="4" />
            <circle className="j-float j-float--5" cx="304" cy="222" r="3" />
            <circle className="j-float j-float--1" cx="340" cy="246" r="3.4" />
          </g>
          <g fill="#8fe7c4">
            <circle className="j-float j-float--2" cx="322" cy="206" r="2.4" />
            <circle className="j-float j-float--3" cx="350" cy="230" r="2.6" />
          </g>
        </g>
        <text x="334" y="316" textAnchor="middle" className="jlabel jlabel--strong">PM2,5 secondaires &amp; ozone</text>
        <text x="334" y="340" textAnchor="middle" className="jlabel jlabel--dim">formés par réaction chimique</text>
      </g>

      {/* 2 — TRANSPORT */}
      <g className={`jlayer jlayer--2${active === 2 ? ' is-on' : ''}`}>
        <path d="M36 316 C140 300 200 330 300 318 C380 308 430 322 484 312 L484 356 L36 356 Z" fill="#f5f0e4" fillOpacity="0.05" />
        <g fill="none" strokeLinecap="round">
          <path className="j-wind j-wind--1" d="M28 90 C140 54 240 118 340 78 C410 50 456 70 496 56" stroke="#8fe7c4" strokeOpacity="0.35" strokeWidth="2" />
          <path className="j-wind j-wind--2" d="M18 150 C130 120 254 172 350 138 C414 116 460 132 502 116" stroke="#83b9e8" strokeOpacity="0.35" strokeWidth="2" />
          <path className="j-wind j-wind--3" d="M22 206 C140 178 250 230 360 194 C420 176 466 190 500 176" stroke="#8fe7c4" strokeOpacity="0.22" strokeWidth="1.6" />
        </g>

        <path className="j-route" d="M108 292 C168 196 300 92 442 118" fill="none" stroke="#e9a468" strokeWidth="2" strokeDasharray="3 9" strokeLinecap="round" />
        <circle cx="108" cy="292" r="46" fill="url(#jGlowCopper)" opacity="0.8" />
        <circle cx="108" cy="292" r="8" fill="#e9a468" />
        <circle cx="108" cy="292" r="16" fill="none" stroke="#e9a468" strokeOpacity="0.6" strokeWidth="1.5" className="j-ping" />
        <circle cx="442" cy="118" r="42" fill="url(#jGlowMint)" opacity="0.85" />
        <circle cx="442" cy="118" r="8" fill="#8fe7c4" />
        <circle cx="442" cy="118" r="16" fill="none" stroke="#8fe7c4" strokeOpacity="0.6" strokeWidth="1.5" className="j-ping j-ping--2" />

        <g fill="#f5f0e4" fillOpacity="0.6">
          <circle className="j-rise j-rise--1" cx="208" cy="222" r="2.6" />
          <circle className="j-rise j-rise--2" cx="268" cy="164" r="2.2" />
          <circle className="j-rise j-rise--3" cx="322" cy="130" r="3" fill="#e9a468" />
          <circle className="j-rise j-rise--1" cx="378" cy="116" r="2.4" fill="#8fe7c4" />
        </g>

        <text x="108" y="346" textAnchor="middle" className="jlabel jlabel--strong">Source d’émission</text>
        <text x="418" y="80" textAnchor="middle" className="jlabel jlabel--strong">À des milliers de km</text>
        <text x="266" y="280" textAnchor="middle" className="jlabel jlabel--dim">Vents dominants</text>
      </g>

      {/* 3 — INHALATION */}
      <g className={`jlayer jlayer--3${active === 3 ? ' is-on' : ''}`}>
        <circle cx="260" cy="300" r="150" fill="url(#jGlowMint)" opacity="0.35" />
        {/* Voies aériennes */}
        <g fill="none" stroke="#f5f0e4" strokeOpacity="0.75" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M214 40 C226 62 234 82 238 104" />
          <path d="M306 40 C294 62 286 82 282 104" />
          <path d="M238 104 C240 142 238 182 244 216 C232 238 206 258 180 286" />
          <path d="M282 104 C280 142 282 182 276 216 C288 238 314 258 340 286" />
          <path d="M244 216 C247 244 250 268 252 298" />
          <path d="M276 216 C273 244 270 268 268 298" />
        </g>
        {/* Anneaux de la trachée */}
        <g stroke="#8fe7c4" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round">
          <line x1="240" y1="132" x2="280" y2="132" />
          <line x1="240" y1="152" x2="280" y2="152" />
          <line x1="240" y1="172" x2="280" y2="172" />
          <line x1="241" y1="192" x2="279" y2="192" />
        </g>
        {/* Alvéoles */}
        <g fill="#12332b" stroke="#8fe7c4" strokeOpacity="0.7" strokeWidth="1.4">
          <circle cx="180" cy="292" r="15" />
          <circle cx="156" cy="304" r="12" />
          <circle cx="196" cy="312" r="11" />
          <circle cx="340" cy="292" r="15" />
          <circle cx="364" cy="304" r="12" />
          <circle cx="324" cy="312" r="11" />
          <circle cx="252" cy="312" r="12" />
          <circle cx="270" cy="320" r="10" />
        </g>
        <path d="M150 326 C190 340 230 336 260 336 C296 336 336 342 372 324" fill="none" stroke="#e9a468" strokeOpacity="0.6" strokeWidth="2" strokeDasharray="4 6" className="j-flow" />
        {/* Particules */}
        <circle cx="260" cy="62" r="9" fill="#f5f0e4" fillOpacity="0.55" />
        <circle cx="250" cy="98" r="5.5" fill="#f5f0e4" fillOpacity="0.7" />
        <g fill="#e9a468">
          <circle className="j-fall j-fall--1" cx="262" cy="142" r="3.4" />
          <circle className="j-fall j-fall--2" cx="258" cy="186" r="3" />
          <circle className="j-fall j-fall--3" cx="248" cy="246" r="3.4" />
          <circle className="j-fall j-fall--4" cx="270" cy="272" r="3" />
          <circle cx="258" cy="300" r="3.6" />
          <circle cx="182" cy="290" r="3.4" />
          <circle cx="262" cy="330" r="3.2" />
        </g>
        {/* Légendes */}
        <g className="j-callouts">
          <line x1="266" y1="66" x2="360" y2="66" stroke="#f5f0e4" strokeOpacity="0.3" />
          <text x="370" y="70" className="jlabel">Nez &amp; gorge</text>
          <line x1="284" y1="164" x2="360" y2="164" stroke="#f5f0e4" strokeOpacity="0.3" />
          <text x="370" y="168" className="jlabel">Trachée</text>
          <line x1="314" y1="252" x2="360" y2="252" stroke="#f5f0e4" strokeOpacity="0.3" />
          <text x="370" y="256" className="jlabel">Bronches</text>
          <line x1="340" y1="320" x2="360" y2="336" stroke="#f5f0e4" strokeOpacity="0.3" />
          <text x="370" y="342" className="jlabel jlabel--strong">Alvéoles &amp; sang</text>
        </g>
      </g>

      {/* 4 — IMPACT */}
      <g className={`jlayer jlayer--4${active === 4 ? ' is-on' : ''}`}>
        <circle cx="260" cy="220" r="170" fill="none" stroke="#8fe7c4" strokeOpacity="0.08" strokeWidth="1.5" />
        <circle cx="260" cy="220" r="130" fill="none" stroke="#8fe7c4" strokeOpacity="0.1" strokeWidth="1.5" />
        {/* Silhouette */}
        <circle cx="260" cy="86" r="36" fill="#12332b" stroke="#f5f0e4" strokeOpacity="0.4" strokeWidth="1.6" />
        <path d="M174 366 C174 288 196 208 228 190 C242 182 278 182 292 190 C324 208 346 288 346 366 Z" fill="#12332b" stroke="#f5f0e4" strokeOpacity="0.35" strokeWidth="1.6" />
        {/* Poumons */}
        <path d="M244 196 C214 204 198 254 204 302 C208 328 228 330 240 304 C248 282 248 232 244 196 Z" fill="#8fe7c4" fillOpacity="0.2" stroke="#8fe7c4" strokeOpacity="0.85" strokeWidth="1.8" />
        <path d="M276 196 C306 204 322 254 316 302 C312 328 292 330 280 304 C272 282 272 232 276 196 Z" fill="#8fe7c4" fillOpacity="0.2" stroke="#8fe7c4" strokeOpacity="0.85" strokeWidth="1.8" />
        {/* Cœur */}
        <path d="M260 232 C248 216 230 224 230 242 C230 262 246 274 260 290 C274 274 290 262 290 242 C290 224 272 216 260 232 Z" fill="#e9a468" fillOpacity="0.9" stroke="#f5f0e4" strokeOpacity="0.5" strokeWidth="1.2" />
        <g fill="none" stroke="#e9a468">
          <circle className="j-ping j-ping--1" cx="260" cy="254" r="26" strokeOpacity="0.5" strokeWidth="1.6" />
          <circle className="j-ping j-ping--2" cx="260" cy="254" r="26" strokeOpacity="0.35" strokeWidth="1.6" />
        </g>
        {/* Vaisseaux / circulation */}
        <path d="M260 292 C262 314 264 330 262 352" fill="none" stroke="#e9a468" strokeOpacity="0.65" strokeWidth="2" strokeDasharray="4 6" className="j-flow" />
        <path d="M232 284 C222 312 218 334 220 356" fill="none" stroke="#e9a468" strokeOpacity="0.4" strokeWidth="1.6" strokeDasharray="3 7" />
        <path d="M288 284 C298 312 302 334 300 356" fill="none" stroke="#e9a468" strokeOpacity="0.4" strokeWidth="1.6" strokeDasharray="3 7" />
        {/* Légendes */}
        <g className="j-callouts">
          <line x1="100" y1="140" x2="190" y2="120" stroke="#f5f0e4" strokeOpacity="0.25" />
          <text x="40" y="134" className="jlabel">Cerveau</text>
          <line x1="60" y1="244" x2="208" y2="252" stroke="#f5f0e4" strokeOpacity="0.25" />
          <text x="36" y="238" className="jlabel">Poumons</text>
          <line x1="408" y1="252" x2="308" y2="254" stroke="#f5f0e4" strokeOpacity="0.25" />
          <text x="414" y="248" className="jlabel jlabel--strong">Cœur</text>
          <line x1="400" y1="344" x2="310" y2="330" stroke="#f5f0e4" strokeOpacity="0.25" />
          <text x="408" y="350" className="jlabel">Sang &amp; organes</text>
        </g>
      </g>

      {/* 5 — ACTION */}
      <g className={`jlayer jlayer--5${active === 5 ? ' is-on' : ''}`}>
        <circle cx="108" cy="74" r="92" fill="url(#jGlowMint)" opacity="0.55" />
        <line x1="36" y1="326" x2="484" y2="326" stroke="#f5f0e4" strokeOpacity="0.25" strokeWidth="1.5" />
        {/* Soleil */}
        <circle cx="108" cy="74" r="30" fill="#e9a468" fillOpacity="0.92" />
        <g stroke="#e9a468" strokeWidth="2" strokeLinecap="round" opacity="0.7">
          <line x1="108" y1="18" x2="108" y2="30" />
          <line x1="108" y1="118" x2="108" y2="130" />
          <line x1="52" y1="74" x2="64" y2="74" />
          <line x1="152" y1="74" x2="164" y2="74" />
          <line x1="68" y1="34" x2="77" y2="43" />
          <line x1="139" y1="105" x2="148" y2="114" />
          <line x1="148" y1="34" x2="139" y2="43" />
          <line x1="77" y1="105" x2="68" y2="114" />
        </g>
        {/* Éolienne */}
        <g>
          <line x1="196" y1="196" x2="196" y2="326" stroke="#f5f0e4" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round" />
          <g className="j-blades">
            <line x1="196" y1="196" x2="196" y2="132" stroke="#8fe7c4" strokeWidth="4" strokeLinecap="round" />
            <line x1="196" y1="196" x2="251" y2="228" stroke="#8fe7c4" strokeWidth="4" strokeLinecap="round" />
            <line x1="196" y1="196" x2="141" y2="228" stroke="#8fe7c4" strokeWidth="4" strokeLinecap="round" />
            <circle cx="196" cy="196" r="6" fill="#0c241e" stroke="#8fe7c4" strokeWidth="2" />
          </g>
        </g>
        {/* Arbres */}
        <g>
          <line x1="252" y1="288" x2="252" y2="326" stroke="#e9a468" strokeWidth="4" strokeLinecap="round" />
          <circle cx="252" cy="266" r="30" fill="#8fe7c4" fillOpacity="0.25" stroke="#8fe7c4" strokeOpacity="0.8" strokeWidth="1.6" />
          <line x1="292" y1="300" x2="292" y2="326" stroke="#e9a468" strokeWidth="3.4" strokeLinecap="round" />
          <circle cx="292" cy="282" r="22" fill="#8fe7c4" fillOpacity="0.2" stroke="#8fe7c4" strokeOpacity="0.7" strokeWidth="1.5" />
        </g>
        {/* Cycliste */}
        <g className="j-bike">
          <circle cx="336" cy="310" r="17" fill="none" stroke="#f5f0e4" strokeOpacity="0.75" strokeWidth="2.2" />
          <circle cx="386" cy="310" r="17" fill="none" stroke="#f5f0e4" strokeOpacity="0.75" strokeWidth="2.2" />
          <path d="M336 310 L354 280 L376 280 L386 310 M354 280 L364 310 L376 280 M364 310 L372 266 L384 262" fill="none" stroke="#8fe7c4" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="384" cy="252" r="8" fill="#f5f0e4" fillOpacity="0.85" />
          <path d="M384 260 L372 268 L380 284" fill="none" stroke="#f5f0e4" strokeOpacity="0.85" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        {/* Bâtiments */}
        <g>
          <rect x="416" y="230" width="28" height="96" fill="#12332b" stroke="#f5f0e4" strokeOpacity="0.4" strokeWidth="1.5" />
          <rect x="448" y="262" width="26" height="64" fill="#12332b" stroke="#f5f0e4" strokeOpacity="0.35" strokeWidth="1.5" />
          <path d="M416 230 L430 216 L444 230" fill="none" stroke="#e9a468" strokeOpacity="0.8" strokeWidth="1.8" strokeLinejoin="round" />
          <g fill="#83b9e8" fillOpacity="0.7">
            <rect x="423" y="242" width="6" height="8" />
            <rect x="433" y="242" width="6" height="8" />
            <rect x="423" y="260" width="6" height="8" />
            <rect x="433" y="260" width="6" height="8" />
            <rect x="454" y="274" width="6" height="8" />
            <rect x="464" y="274" width="6" height="8" />
            <rect x="454" y="292" width="6" height="8" />
          </g>
        </g>
        <g fill="#8fe7c4">
          <circle className="j-float j-float--1" cx="118" cy="176" r="3" />
          <circle className="j-float j-float--2" cx="152" cy="204" r="2.2" />
          <circle className="j-float j-float--3" cx="88" cy="198" r="2.4" />
        </g>
        <text x="36" y="362" className="jlabel jlabel--strong">Moins d’émissions, un air plus sain</text>
      </g>
    </svg>
  )
}

export default function ParticleJourney() {
  const [active, setActive] = useState(0)
  const stepRefs = useRef([])

  useEffect(() => {
    const nodes = stepRefs.current.filter(Boolean)
    if (!nodes.length || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver((entries) => {
      let best = null
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        if (!best || entry.intersectionRatio > best.intersectionRatio) best = entry
      })
      if (best) {
        const index = Number(best.target.getAttribute('data-step'))
        if (!Number.isNaN(index)) setActive(index)
      }
    }, { rootMargin: '-45% 0px -45% 0px', threshold: [0, 0.01, 0.2] })
    nodes.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [])

  const goToStep = (index) => {
    const node = stepRefs.current[index]
    if (!node) return
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    node.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' })
    setActive(index)
  }

  return (
    <section className="section section--journey" id="parcours" aria-labelledby="journey-title">
      <div className="container">
        <div className="section-heading section-heading--split section-heading--split-wide">
          <div>
            <p className="eyebrow reveal">
              <span className="eyebrow__line" aria-hidden="true"></span>
              <span>Le voyage d’une particule</span>
            </p>
            <h2 className="section-title reveal" id="journey-title">
              De la cheminée <span className="serif italic text-teal">jusqu’à nos poumons</span>.
            </h2>
          </div>
          <p className="section-lead reveal">
            Une particule fine suit un chemin bien précis — de son émission à son impact sur notre santé.
            Faites défiler pour suivre chaque étape, puis découvrez comment interrompre le voyage.
          </p>
        </div>

        <div className="journey">
          <aside className="journey__visual reveal" aria-label="Illustration animée de l’étape en cours">
            <div className="journey__frame" data-step={active}>
              <div className="journey__top">
                <span className="journey__count">
                  <strong>0{active + 1}</strong> / 06
                </span>
                <span className="journey__phase">
                  <span className="journey__phase-dot" aria-hidden="true"></span>
                  {STEPS[active].kicker}
                </span>
              </div>

              <div className="journey__scene">
                <JourneyScene active={active} />
              </div>

              <nav className="journey__dots" aria-label="Étapes du voyage d’une particule">
                {STEPS.map((step, i) => (
                  <button
                    key={step.id}
                    type="button"
                    className={`journey__dot${i === active ? ' is-active' : ''}${i < active ? ' is-passed' : ''}`}
                    aria-label={`Étape ${i + 1} : ${step.kicker}`}
                    aria-current={i === active ? 'step' : undefined}
                    onClick={() => goToStep(i)}
                  >
                    <span className="journey__dot-fill" aria-hidden="true"></span>
                  </button>
                ))}
              </nav>
            </div>
          </aside>

          <ol className="journey__steps">
            {STEPS.map((step, i) => (
              <li
                key={step.id}
                ref={(el) => { stepRefs.current[i] = el }}
                data-step={i}
                className={`journey__step${i === active ? ' is-active' : ''}`}
                aria-current={i === active ? 'step' : undefined}
              >
                <span className="journey__step-num" aria-hidden="true">0{i + 1}</span>
                <p className="journey__step-kicker">{step.kicker}</p>
                <h3 className="journey__step-title">{step.title}</h3>
                <p className="journey__step-text">{step.text}</p>
                <p className="journey__fact">
                  <strong>{step.factValue}</strong>
                  <span>{step.factLabel}</span>
                </p>
                {i === STEPS.length - 1 && (
                  <a className="btn btn--primary journey__cta" href="#agir">
                    <span>Passer à l’action</span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12H19M19 12L13 6M19 12L13 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </a>
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
