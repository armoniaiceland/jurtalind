// Allur fastur texti viðmótsins (sjá SPEC.md, kafla 4a).
//
// `breytanlegirTextar` eru textar sem Guðný getur breytt í admin („Textar vefsins“).
// Gildin hér eru sjálfgefin. Ef röð er til í töflunni `textar` gildir hún í staðinn.

export const manudir = [
  'Janúar', 'Febrúar', 'Mars', 'Apríl', 'Maí', 'Júní',
  'Júlí', 'Ágúst', 'September', 'Október', 'Nóvember', 'Desember',
] as const
/** Fornu mánaðaheitin, hvert parað við þann mánuð sem það nær yfir að mestu (Ýlir 20. nóv–19. des o.s.frv.). */
export const fornirManudir = [
  'Mörsugur', 'Þorri', 'Góa', 'Einmánuður', 'Harpa', 'Skerpla',
  'Sólmánuður', 'Heyannir', 'Tvímánuður', 'Haustmánuður', 'Gormánuður', 'Ýlir',
] as const
export const manudirStutt = ['jan', 'feb', 'mar', 'apr', 'maí', 'jún', 'júl', 'ágú', 'sep', 'okt', 'nóv', 'des'] as const

export const valkostir = {
  riki: { jurt: 'Jurt', sveppur: 'Sveppur' },
  stada: { drog: 'Drög', birt: 'Birt' },
  flokkur: {
    grasafraedi: 'Grasafræði',
    busvaedi: 'Búsvæði',
    arstidir: 'Árstíðir',
    sveppir: 'Sveppir',
    saga: 'Saga',
    thjodtru: 'Þjóðtrú',
    pistill: 'Pistill',
    annad: 'Annað',
  },
  uppskriftartegund: {
    te: 'Te',
    krydd: 'Krydd',
    olia: 'Olía',
    smyrsl: 'Smyrsl',
    bad: 'Bað',
    drykkur: 'Drykkur',
    annad: 'Annað',
  },
  nytjar: {
    te: 'Te',
    matur: 'Matur',
    krydd: 'Krydd',
    laekningar: 'Hefðbundin notkun',
    litun: 'Litun',
    fodur: 'Fóður',
    bad: 'Bað',
    annad: 'Annað',
  },
} as const

export type Valkostir = keyof typeof valkostir

const fjoldiOrd = ['', 'ein', 'tvær', 'þrjár', 'fjórar', 'fimm', 'sex', 'sjö', 'átta', 'níu', 'tíu',
  'ellefu', 'tólf', 'þrettán', 'fjórtán', 'fimmtán', 'sextán', 'sautján', 'átján', 'nítján', 'tuttugu']

export const vefur = {
  nafn: 'Jurtalind',
  dagatal: {
    hringur: (manudur: string, forn: string) => `Tínsludagatal · ${manudur} · ${forn} · `,
    haegt: (manudur: string) => `Í ${manudur.toLowerCase()} er hægt að tína`,
    hvild: (manudur: string) => `Í ${manudur.toLowerCase()} hvílist landið`,
    fyrirsogn: (heiti: string, adrar: number) =>
      adrar === 0 ? heiti : adrar === 1 ? `${heiti} og ein önnur` : `${heiti} og ${fjoldiOrd[adrar] ?? adrar} aðrar`,
    naestaTinsla: (manudur: string) => `Tínslan hefst aftur í ${manudur.toLowerCase()}`,
    undirtitill: 'Tínsludagatal Guðnýjar',
    nr: (m: number, texti: string) => `Nr. ${String(m).padStart(2, '0')} — ${texti}`,
    fyrstar: 'Fyrstar á vorin',
    ar: 'Mánuðir ársins þar sem eitthvað er í tínslu',
    bil: (fra: string, til: string) => (fra === til ? fra : `${fra}–${til}`),
  },
  forsidaMerki: 'Jurtalind, forsíða',
  farAdEfni: 'Fara beint í efni',
  valmynd: 'Valmynd',
  sidur: {
    jurtir: 'Jurtabókin',
    uppskriftir: 'Uppskriftir',
    greinar: 'Greinar',
    grasakarfan: 'Grasakarfan',
    baekur: 'Gömlu bækurnar',
    grasavis: 'Grasavís',
    um: 'Um',
    skra: 'Nytjajurtaskráin',
  },
  lesaMeira: 'Lesa meira',
  allar: {
    greinar: 'Allar greinar',
    jurtir: 'Öll Jurtabókin',
    uppskriftir: 'Allar uppskriftir',
    grasakarfan: 'Öll Grasakarfan',
  },
  ekkertEnn: 'Hér er ekkert komið enn.',
  leit: {
    titill: 'Leit',
    reitur: 'Leita á vefnum',
    hnappur: 'Leita',
    inngangur: 'Leitaðu í jurtum, uppskriftum, greinum og Grasakörfunni.',
    fjoldi: (n: number, q: string) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'niðurstaða' : 'niðurstöður'} fyrir „${q}“`,
    ekkert: (q: string) => `Ekkert fannst við „${q}“.`,
    abending: 'Prófaðu annað orð eða styttra, til dæmis heiti jurtar.',
    flokkar: { jurtir: 'Jurt', uppskriftir: 'Uppskrift', greinar: 'Grein', grasakarfan: 'Grasakarfan' },
    baekur: (q: string) => `Leita að „${q}“ í gömlu jurtabókunum`,
  },
  skra: {
    // Mjúkt bandstrik svo langa orðið brotni á mjóum skjá.
    fyrirsogn: 'Nytjajurta\u00ADskráin',
    leit: 'Leita að heiti',
    leitHjalp: 'Íslenskt, latneskt eða gamalt heiti',
    nytjar: 'Nytjar',
    manudur: 'Í tínslu í',
    aett: 'Ætt',
    riki: 'Jurtir eða sveppir',
    allt: 'Allt',
    allar: 'Allar',
    hvenaer: 'Hvenær sem er',
    sia: 'Sía',
    hreinsa: 'Hreinsa síur',
    fjoldi: (n: number) => (n % 10 === 1 && n % 100 !== 11 ? `${n} tegund` : `${n} tegundir`),
    ekkert: 'Engin tegund passar við þessar síur.',
    abending: 'Prófaðu að fjarlægja síu eða leita að hluta heitisins.',
    sveppur: 'Sveppur',
    sveppavarud:
      'Aldrei má borða svepp eftir greiningu á vef eða eftir mynd. Margir ætir sveppir eiga eitraða tvífara. Fáðu reyndan sveppafræðing til að staðfesta greininguna áður en nokkuð er borðað.',
    sidaAf: (s: number, af: number) => `Síða ${s} af ${af}`,
    fyrri: 'Fyrri síða',
    naesta: 'Næsta síða',
    ollSkrain: (n: number) => `Öll nytjajurtaskráin (${n})`,
    dalkar: { heiti: 'Heiti', aett: 'Ætt', nytjar: 'Nytjar', tinsla: 'Tínsla' },
  },
  grasavis: {
    draga: 'Dragðu spil',
    dragaDagsins: 'Dragðu jurt dagsins',
    annad: 'Dragðu annað spil',
    heilraedi: 'Heilræðið þitt',
    spurning: 'Spurning jurtarinnar',
    jurtabok: (heiti: string) => `${heiti} í Jurtabókinni`,
    engin: 'Spilin eru ekki tilbúin enn. Komdu aftur fljótlega.',
    titill: (heiti: string, thema: string) => `${heiti} · ${thema}`,
  },
  baekur: {
    titill: 'Gamlar jurtabækur',
    inngangur:
      'Tvær elstu íslensku bækurnar um jurtir, í heild sinni. Lestu þær, sæktu þær eða leitaðu í þeim. Skannaðar af Landsbókasafni Íslands – Háskólabókasafni.',
    leitReitur: 'Leita í bókunum',
    leitReiturBok: (titill: string) => `Leita í ${titill}`,
    leitHnappur: 'Leita',
    abending:
      'Leitað er í ljóslesnum texta, svo stafsetningin er gömul og sum orð hafa lesist rangt. Prófaðu gömul orð og orðhluta, t.d. „urt“, „blóðberg“, „seyði“ eða „smyrsl“. Z og s eru jöfn.',
    fjoldi: (n: number, fleiri: boolean) => `${fleiri ? 'Yfir ' : ''}${n} ${n % 10 === 1 && n % 100 !== 11 ? 'síða' : 'síður'}`,
    ekkert: (q: string) => `Ekkert fannst við „${q}“.`,
    sida: (n: number) => `Síða ${n}`,
    opnaSidu: 'Opna síðuna í PDF',
    lesa: 'Leita í bókinni',
    lesaTexta: 'Lesa textann',
    saekjaTengill: (mb: number) => `Sækja PDF (${mb} MB)`,
    sidaAf: (n: number, m: number) => `Síða ${n} af ${m}`,
    fyrri: '← Fyrri síða',
    naesta: 'Næsta síða →',
    faraASidu: 'Síða',
    fara: 'Fara',
    allurTextinn: 'Öll bókin sem texti',
    pdf: 'PDF',
    afturILeit: (q: string) => `← Aftur í leitina að „${q}“`,
    audSida: 'Enginn texti á þessari síðu. Hún er líklega auð eða aðeins með mynd. Sjáðu hana í PDF-skránni.',
    textiTitill: (titill: string) => `${titill}: textinn`,
    textiInngangur: (sidur: number) => `Allur textinn í einu lagi, ${sidur} ${sidur % 10 === 1 && sidur % 100 !== 11 ? 'síða' : 'síður'}. Smelltu á síðunúmer til að lesa eina síðu í einu eða opna hana í PDF.`,
    textiAbending:
      'Textinn er ljóslesinn úr skönnuðu bókinni og getur innihaldið villur, sérstaklega í Grasnytjum, sem eru prentaðar með gotnesku letri. Berðu saman við PDF-síðuna ef eitthvað er óljóst.',
    saekja: (mb: number) => `Sækja PDF (${mb} MB)`,
    baekurIs: 'Á Bækur.is',
    sidurFjoldi: (n: number) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'síða' : 'síður'}`,
    allar: 'Allar gömlu bækurnar',
    titilsida: (titill: string) => `Titilsíða ${titill}`,
    heimild:
      'Skönnun: Landsbókasafn Íslands – Háskólabókasafn (baekur.is). Bækurnar eru í almenningseign. Textinn er ljóslesinn og getur innihaldið villur.',
    stor: 'Leitarniðurstöðurnar opna textann á réttri síðu. Þaðan má líka opna síðuna sjálfa í PDF-skránni, sem er stór.',
    grein: 'Lestu um bækurnar og hvað þær segja um tíu algengar lækningajurtir',
    jurtILeit: (heiti: string) => `Leita að „${heiti}“ í gömlu jurtabókunum`,
    um: {
      grasnytjar: {
        titill: 'Grasnytjar',
        fulltHeiti: 'Gras-nytiar eda Gagn þat, sem hverr buandi madr getr haft af þeim ósánum villi-jurtum, sem vaxa í land-eign hanns, handa fáfródum búendum og grid-mönnum á Íslandi',
        hofundur: 'Björn Halldórsson í Sauðlauksdal',
        ar: '1783',
        utgafa: 'Skrifað 1781. Prentað í Kaupmannahöfn 1783 af August Friderich Stein.',
        lysing:
          'Hagnýt handbók séra Björns Halldórssonar í Sauðlauksdal (1724–1794) um það hvað bændur og vinnufólk geti haft af villijurtum til matar, litunar, sútunar, fóðurs og lækninga. Prentuð með gotnesku letri (fraktúr).',
      },
      'islenzk-grasafraedi': {
        titill: 'Íslenzk grasafræði',
        fulltHeiti: 'Íslenzk grasafræði',
        hofundur: 'Oddur Jónsson Hjaltalín',
        ar: '1830',
        utgafa: 'Útgefin að tilhlutun Hins íslenzka bókmentafélags. Kaupmannahöfn, í prentsmiðju N. G. F. Kristensens ekkju, 1830.',
        lysing:
          'Fyrsta íslenska flóran, eftir Odd Jónsson Hjaltalín (1782–1840), lækni í Bjarnarhöfn. Inngangur að grasafræði, lýsingar á íslenskum plöntum með gömlum heitum og nytjum þeirra til matar, litunar og lækninga.',
      },
    },
  },
  tinsla: 'Tínslutími',
  tinslaNuna: 'Í tínslu núna',
  varud: 'Varúð:',
  aett: 'Ætt',
  nytjar: 'Nytjar',
  onnurHeiti: 'Önnur heiti',
  einkenni: 'Einkenni',
  busvaedi: 'Búsvæði',
  frodleikur: 'Fróðleikur',
  heimildir: 'Heimildir',
  hraefni: 'Hráefni',
  adferd: 'Aðferð',
  vinnubok: 'Úr vinnubókinni',
  tengdarTegundir: 'Tegundir',
  tengdarUppskriftir: 'Uppskriftir með þessari tegund',
  fannstEkki: 'Síðan fannst ekki',
  fannstEkkiTexti: 'Kannski hefur hún verið færð eða er ekki tilbúin enn.',
  aForsidu: 'Á forsíðu',
  mynd: 'Mynd',
  myndaheimildir: 'Myndir og leyfi',
  myndaheimildirInngangur: 'Myndir sem ekki eru teknar af Guðnýju eru birtar með leyfi höfunda samkvæmt Creative Commons eða eru í almenningseign. Hér eru höfundar þeirra og leyfi.',
  heimildMyndar: 'Uppruni',
  // Síðufótur (SPEC.md, kafli 1)
  fotur: {
    samband: 'Samband',
    fyrirtaeki: 'Armonia ehf',
    netfang: 'armonia@armonia.is',
    hofundarrettur: (ar: number) => `© ${ar} Armonia ehf. Allur réttur áskilinn.`,
    smidad: 'Vefur smíðaður af',
    vefsmidja: 'vefsmidja.is',
    vefsmidjaSlod: 'https://vefsmidja.is',
    breyta: 'Breyta',
    myndaheimildir: 'Myndir og leyfi',
  },
} as const

/** Textar sem hægt er að breyta í admin. Röðin hér er röðin í forminu. */
export const breytanlegirTextar = [
  { lykill: 'forsida.titill_a', hopur: 'Forsíða', merki: 'Fyrirsögn, fyrri hluti', sjalfgefid: 'Það sem' },
  { lykill: 'forsida.titill_b', hopur: 'Forsíða', merki: 'Fyrirsögn, seinni hluti', sjalfgefid: 'landið gefur' },
  {
    lykill: 'forsida.inngangur', hopur: 'Forsíða', merki: 'Inngangur undir myndunum', langur: true,
    sjalfgefid: 'Jurtir og sveppir Íslands, tíndir á göngu og prófaðir heima. Myndir, rödd og tilraunir úr sveitinni á Suðurlandi.',
  },
  { lykill: 'forsida.hnappur', hopur: 'Forsíða', merki: 'Texti á aðalhnappi', sjalfgefid: 'Skoða Jurtabókina' },
  { lykill: 'forsida.greinar_titill', hopur: 'Forsíða', merki: 'Fyrirsögn yfir greinum', sjalfgefid: 'Nýjar greinar' },
  { lykill: 'forsida.jurtir_titill', hopur: 'Forsíða', merki: 'Fyrirsögn yfir jurtum', sjalfgefid: 'Í tínslu núna' },
  {
    lykill: 'forsida.tinsla_virding', hopur: 'Forsíða', merki: 'Áminning undir jurtum í tínslu', langur: true,
    sjalfgefid: 'Tíndu aðeins þar sem nóg er af jurtinni og aldrei meira en þriðjung af hverri plöntu.',
  },
  { lykill: 'forsida.grasavis_titill', hopur: 'Forsíða', merki: 'Fyrirsögn yfir Grasavís', sjalfgefid: 'Jurt dagsins' },
  {
    lykill: 'forsida.grasavis_texti', hopur: 'Forsíða', merki: 'Texti við Grasavís', langur: true,
    sjalfgefid: 'Hugsaðu um eitthvað sem liggur þér á hjarta og dragðu spil. Jurtin sem kemur upp hefur heilræði og spurningu handa þér.',
  },
  { lykill: 'forsida.baekur_titill', hopur: 'Forsíða', merki: 'Fyrirsögn yfir gömlu bókunum', sjalfgefid: 'Gömlu bækurnar' },
  {
    lykill: 'forsida.baekur_texti', hopur: 'Forsíða', merki: 'Texti við gömlu bækurnar', langur: true,
    sjalfgefid: 'Grasnytjar séra Björns í Sauðlauksdal frá 1783 og Íslenzk grasafræði Odds Hjaltalíns frá 1830, í heild sinni. Lestu þær, sæktu þær eða leitaðu í þeim að jurtinni þinni.',
  },
  { lykill: 'um.titill', hopur: 'Um-síðan', merki: 'Fyrirsögn', sjalfgefid: 'Um Jurtalind' },
  {
    lykill: 'um.inngangur', hopur: 'Um-síðan', merki: 'Inngangur', langur: true,
    sjalfgefid: 'Persónulegur jurtavefur Guðnýjar Láru Gunnarsdóttur grasakonu, þar sem þú kynnist jurt á göngu og prófar svo að búa eitthvað til úr henni heima.',
  },
  {
    lykill: 'um.meginmal', hopur: 'Um-síðan', merki: 'Meginmál', md: true,
    sjalfgefid: [
      '## Guðný Lára',
      'Það er eitthvað við ilminn af blóðberginu sem flytur mig samstundis aftur í bernskuna. Aftur út í móa, þar sem ég var með ömmu minni og heimurinn var fullur af undrum. Hún kenndi mér að þekkja jurtirnar og að taka eftir fuglunum, dýrunum og öllum litlu merkjunum sem náttúran sendir okkur, ef við gefum okkur tíma til að hlusta og horfa.',
      'Rætur fjölskyldu minnar liggja á Austfjörðum, mamma er frá Seyðisfirði og pabbi frá Reyðarfirði, en ég ólst líka upp í Grímsnesi og þekki fjöllin þar eins og handarbakið á mér. Mamma vann við garðyrkju á Sólheimum og saman ræktuðum við tré, jurtir og blóm í brekku við sveitabæinn. Seinna vann ég sjálf við lífræna ræktun í Skjóli Skyggnis.',
      'Í kennaranáminu við Háskólann á Akureyri gerði ég mitt eigið herbaríum, sem ég á enn. Síðar sótti ég jurtagöngur og námskeið, kynnti mér kínverska læknisfræði og lærði loks í Skóla grasakonunnar (HerbWoman). Lokaverkefnið mitt þaðan, [Rætur þekkingar](/skjol/raetur-thekkingar.pdf), er materia medica um tíu íslenskar lækningajurtir, og [greinarnar um þær hér á vefnum](/greinar/raetur-thekkingar-tiu-islenskar-laekningajurtir) byggja á því.',
      'Ég er líka tónlistarkona, jógakennari (Nidra og Yin) og listakona. Með Stefáni Erni held ég kirtan, tónheilun og retreat í Grímsnesi. Nánar á [armonia.is](https://armonia.is) og [retreatsiceland.com](https://retreatsiceland.com).',
    ].join('\n\n'),
  },
  { lykill: 'sidur.jurtir_inngangur', hopur: 'Inngangar síðna', merki: 'Jurtabókin', langur: true, sjalfgefid: 'Ein síða á hverja jurt og svepp: einkenni, búsvæði, tínslutími og hvað ber að varast.' },
  { lykill: 'sidur.skra_inngangur', hopur: 'Inngangar síðna', merki: 'Nytjajurtaskráin', langur: true, sjalfgefid: 'Allar jurtir og sveppir í Jurtalind, líka þær sem eiga ekki enn sína eigin síðu. Leitaðu að heiti eða síaðu eftir nytjum, tínslumánuði og ætt.' },
  { lykill: 'sidur.uppskriftir_inngangur', hopur: 'Inngangar síðna', merki: 'Uppskriftir', langur: true, sjalfgefid: 'Te, kryddsalt, olíur, smyrsl og baðvörur úr því sem landið gefur.' },
  { lykill: 'sidur.greinar_inngangur', hopur: 'Inngangar síðna', merki: 'Greinar', langur: true, sjalfgefid: 'Lengri greinar um grasafræði og náttúru: búsvæði, árstíðir, sveppi, sögu og þjóðtrú.' },
  { lykill: 'sidur.grasavis_inngangur', hopur: 'Inngangar síðna', merki: 'Grasavís', langur: true, sjalfgefid: 'Jurtaspil úr íslenskri náttúru. Hugsaðu um eitthvað sem liggur þér á hjarta og dragðu spil. Heilræðið sprettur af einhverju sem sést á jurtinni sjálfri, svo þú lærir að þekkja hana um leið.' },
  { lykill: 'sidur.grasakarfan_inngangur', hopur: 'Inngangar síðna', merki: 'Grasakarfan', langur: true, sjalfgefid: 'Árstíðabundin dagbók: stuttar færslur með mynd, dagsetningu og stað.' },
  { lykill: 'fotur.lysing', hopur: 'Síðufótur', merki: 'Lýsing í síðufæti', langur: true, sjalfgefid: 'Íslenskur jurtavefur Guðnýjar Láru grasakonu.' },
] as const satisfies readonly {
  lykill: string
  hopur: string
  merki: string
  sjalfgefid: string
  langur?: boolean
  md?: boolean
}[]

export type TextaLykill = (typeof breytanlegirTextar)[number]['lykill']

/** Myndir vefsins sem hægt er að skipta út í admin. Án myndar gildir `sjalfgefid` úr public/. */
export const vefmyndaRaufar = [
  { lykill: 'forsida.vinstri', merki: 'Forsíða, vinstri flötur', sjalfgefid: 'myndband' },
  { lykill: 'forsida.haegri', merki: 'Forsíða, hægri flötur', sjalfgefid: 'myndband' },
  { lykill: 'um.mynd', merki: 'Um-síðan', sjalfgefid: 'gudny' },
  { lykill: 'grasavis.bakhlid', merki: 'Bakhlið Grasavís-spilanna', sjalfgefid: 'bakhlid' },
] as const

export type VefmyndaLykill = (typeof vefmyndaRaufar)[number]['lykill']

export const sjalfgefidMyndband = {
  poster: '/myndir/gras-poster.jpg',
  webm: '/myndir/gras.webm',
  mp4: '/myndir/gras.mp4',
  alt: 'Fíflar og gras bærast í golu',
}

/** Sjálfgefin ljósmynd á bakhlið Grasavís-spilanna (kyrrmynd úr forsíðumyndbandinu). */
export const sjalfgefinBakhlid = { slod: '/myndir/gras-poster.jpg' }

/** Sjálfgefin mynd á Um-síðunni ef engin er valin í admin. */
export const sjalfgefinUmMynd = {
  slod: '/myndir/gudny-lara.webp',
  alt: 'Guðný Lára Gunnarsdóttir',
  breidd: 570,
  haed: 696,
}

export const admin = {
  titill: 'Ritstjórn',
  innskraning: {
    utskra: 'Skrá út',
  },
  valmynd: {
    yfirlit: 'Yfirlit',
    textar: 'Textar vefsins',
    vefmyndir: 'Myndir vefsins',
    myndasafn: 'Myndasafn',
    skodaVef: 'Skoða vefinn',
  },
  yfirlit: {
    nyDagbok: '+ Dagbók',
    drog: 'Drög',
    engin: 'Ekkert enn.',
    nytt: (heiti: string) => `+ ${heiti}`,
  },
  gerdir: {
    greinar: { eintala: 'Grein', fleirtala: 'Greinar', ny: 'Ný grein' },
    tegundir: { eintala: 'Tegund', fleirtala: 'Tegundir', ny: 'Ný tegund' },
    uppskriftir: { eintala: 'Uppskrift', fleirtala: 'Uppskriftir', ny: 'Ný uppskrift' },
    dagbok: { eintala: 'Dagbókarfærsla', fleirtala: 'Grasakarfan', ny: 'Ný færsla í Grasakörfuna' },
    spil: { eintala: 'Spil', fleirtala: 'Grasavís-spil', ny: 'Nýtt spil' },
  },
  reitir: {
    titill: 'Titill',
    slug: 'Slóð',
    flokkur: 'Flokkur',
    forsidumynd_id: 'Aðalmynd',
    mynd_id: 'Mynd',
    inngangur_md: 'Inngangur',
    meginmal_md: 'Meginmál',
    heimildir_md: 'Heimildir',
    stada: 'Staða',
    heiti: 'Heiti',
    latneskt_heiti: 'Latneskt heiti',
    riki: 'Jurt eða sveppur',
    onnur_heiti: 'Önnur heiti (kommuaðskilin)',
    aett: 'Ætt',
    stutt_lysing: 'Stutt lýsing (ein til tvær setningar)',
    tinsla_fra: 'Tínsla frá',
    tinsla_til: 'Tínsla til',
    sida: 'Full síða í Jurtabókinni',
    einkenni_md: 'Einkenni',
    busvaedi_md: 'Búsvæði',
    varast_md: 'Varast (líkar tegundir, eituráhrif)',
    frodleikur_md: 'Fróðleikur og þjóðtrú',
    tegund: 'Tegund uppskriftar',
    hraefni_md: 'Hráefni',
    adferd_md: 'Aðferð',
    vinnubok_md: 'Úr vinnubókinni',
    dags: 'Dagsetning',
    stadur: 'Staður (byggðarlag, aldrei nákvæm hnit)',
    texti_md: 'Texti',
    tegund_id: 'Tegund',
    thema: 'Þema',
    sjon: 'Sjón (það sem sést á jurtinni)',
    heilraedi: 'Heilræði',
    spurning: 'Spurning jurtarinnar',
    tegundir: 'Tengdar tegundir',
    nytjar: 'Nytjar',
  },
  form: {
    vista: 'Vista',
    vistaOgBirta: 'Vista og birta',
    eyda: 'Eyða',
    eydaSpurning: 'Viltu örugglega eyða þessu? Það er ekki hægt að afturkalla.',
    haettaVid: 'Hætta við',
    skodaASidu: 'Skoða á vefnum',
    vistad: 'Vistað.',
    eytt: 'Eytt.',
    villur: 'Lagaðu reitina sem eru merktir hér fyrir neðan.',
    skylda: 'Þennan reit þarf að fylla út.',
    ogilt: 'Ógilt gildi.',
    ofLangt: 'Of langt.',
    slugTekid: 'Þessi slóð er þegar í notkun. Veldu aðra.',
    slugHjalp: 'Slóðin á vefnum. Búin til sjálfkrafa úr heitinu ef hún er tóm.',
    mdHjalp: 'Markdown: **feitt**, *skáletrað*, [tengill](https://…), auð lína milli efnisgreina.',
    ekkertValid: '— ekkert valið —',
    tilBaka: 'Til baka',
    ekkiHaegtAdEyda: 'Ekki hægt að eyða: annað efni vísar í þetta (t.d. spil sem tilheyrir tegundinni).',
  },
  mynd: {
    engin: 'Engin mynd',
    velja: 'Velja úr myndasafni',
    ny: 'Hlaða upp nýrri mynd',
    alt: 'Lýsing myndar (fyrir skjálesara)',
    hofundur: 'Höfundur (tómt ef mynd Guðnýjar)',
    leyfi: 'Leyfi, t.d. CC BY-SA 4.0',
    leyfiSlod: 'Slóð á leyfið',
    heimildSlod: 'Uppruni myndar (slóð)',
    altFyrst: 'Skrifaðu stutta lýsingu á myndinni fyrst.',
    minnka: 'Minnka mynd…',
    hleda: 'Hleð upp…',
    tilbuin: 'Myndin er komin inn. Mundu að vista.',
    villa: 'Ekki tókst að hlaða myndinni upp.',
    jsVantar: 'Kveiktu á JavaScript til að hlaða upp myndum (þær eru minnkaðar í símanum áður en þær eru sendar).',
    eydaSpurning: 'Eyða myndinni alls staðar þar sem hún er notuð?',
    sjalfgefin: 'Sjálfgefið (myndband af grasi)',
    sjalfgefinUm: 'Sjálfgefið (mynd af Guðnýju)',
    sjalfgefinBakhlid: 'Sjálfgefið (blóm í grasi)',
    engarMyndir: 'Engar myndir enn.',
  },
  textar: {
    hjalp: 'Tómur reitur þýðir að sjálfgefni textinn birtist.',
  },
  innflutningur: {
    titill: 'Flytja inn tegundaskrá',
    tengill: 'Flytja inn úr CSV',
    inngangur:
      'Hladdu upp CSV-skrá úr töflureikni (Excel, Google Sheets, Numbers). Fyrsta línan eru dálkaheitin. Tegundir eru paraðar við þær sem fyrir eru eftir latneska heitinu, eða íslenska heitinu ef latneskt heiti vantar. Þú sérð yfirlit áður en nokkuð er vistað.',
    dalkar: 'Dálkar: Heiti (skylda), Latneskt heiti, Önnur heiti, Ætt, Ríki (jurt eða sveppur), Nytjar, Stutt lýsing.',
    nytjarHjalp: (kostir: string) => `Nytjar eru aðskildar með kommu, t.d. „te, krydd“. Leyfð gildi: ${kostir}.`,
    tomirReitir: 'Tómur reitur breytir engu: það sem fyrir er heldur sér. Nýjar tegundir fara inn sem drög án síðu í Jurtabókinni.',
    synidaemi: 'Sækja sýnidæmi (CSV)',
    skra: 'CSV-skrá',
    eda: 'eða límdu textann hér',
    forskoda: 'Skoða yfirlit',
    yfirlit: 'Yfirlit',
    nyjar: (n: number) => `Nýjar tegundir: ${n}`,
    breyttar: (n: number) => `Breyttar tegundir: ${n}`,
    obreyttar: (n: number) => `Óbreyttar: ${n}`,
    hafnadar: (n: number) => `Hafnað: ${n} (verður ekki vistað)`,
    lina: (n: number) => `Lína ${n}`,
    hunsadir: (d: string) => `Þessir dálkar eru ekki þekktir og verða hunsaðir: ${d}.`,
    tomt: '(tómt)',
    vista: (nyjar: number, breyttar: number) => `Vista ${nyjar} nýjar og ${breyttar} breyttar`,
    ekkertAdVista: 'Ekkert að vista: allar tegundirnar eru eins og í skránni.',
    vistad: (nyjar: number, breyttar: number) => `Vistað: ${nyjar} nýjar og ${breyttar} breyttar tegundir.`,
    byrjaAftur: 'Velja aðra skrá',
    villur: {
      tomt: 'Skráin er tóm eða hefur bara dálkaheiti.',
      ofStort: 'Skráin er of stór (hámark 1 MB).',
      ofMargarRadir: 'Of margar raðir (hámark 5000).',
      heitiDalkVantar: 'Dálkinn „Heiti“ vantar í fyrstu línuna.',
    },
    astaedur: {
      heitiVantar: 'Heiti vantar.',
      ogiltRiki: (g: string) => `Ríki „${g}“ er hvorki jurt né sveppur.`,
      othekktarNytjar: (g: string) => `Óþekktar nytjar: ${g}.`,
      ofLangt: (d: string) => `Of langur texti í dálkinum ${d}.`,
      tvitekid: (n: number) => `Sama tegund og í línu ${n}.`,
      slodTekin: (s: string) => `Slóðin „${s}“ er þegar í notkun hjá annarri tegund.`,
    },
  },
} as const
