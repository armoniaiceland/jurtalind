// English text for the English site under /en (SPEC.md 4a). Only what has been translated
// lives here; anything missing falls back to Icelandic (is.ts) through src/i18n/index.ts.

import type * as is from './is'

/** Same shape as the Icelandic text, but every part optional and strings widened. */
type Hluti<T> = T extends string
  ? string
  : T extends (...a: infer A) => infer R
    ? (...a: A) => Hluti<R>
    : T extends readonly (infer U)[]
      ? readonly Hluti<U>[]
      : T extends object
        ? { [K in keyof T]?: Hluti<T[K]> }
        : T

export const manudir: Hluti<typeof is.manudir> = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]
/** The old Icelandic month names are kept, with a gloss, since they have no English equivalent. */
export const fornirManudir: Hluti<typeof is.fornirManudir> = [
  'Mörsugur', 'Þorri', 'Góa', 'Einmánuður', 'Harpa', 'Skerpla',
  'Sólmánuður', 'Heyannir', 'Tvímánuður', 'Haustmánuður', 'Gormánuður', 'Ýlir',
]
export const manudirStutt: Hluti<typeof is.manudirStutt> = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export const tinsluhlutar: Hluti<typeof is.tinsluhlutar> = {
  blod: 'Leaves',
  blom: 'Flowers',
  stongull: 'Stems',
  ber: 'Berries',
  frae: 'Seeds',
  rot: 'Roots',
  heil: 'Whole plant',
  sveppur: 'Mushrooms',
}

export const landshlutar: Hluti<typeof is.landshlutar> = {
  hofudborgarsvaedi: 'Capital region',
  sudurnes: 'Reykjanes peninsula',
  vesturland: 'West Iceland',
  vestfirdir: 'Westfjords',
  nordurland_vestra: 'Northwest Iceland',
  nordurland_eystra: 'Northeast Iceland',
  austurland: 'East Iceland',
  sudurland: 'South Iceland',
  halendi: 'Highlands',
}

export const valkostir: Hluti<typeof is.valkostir> = {
  riki: { jurt: 'Plant', sveppur: 'Mushroom' },
  sol: { sol: 'Full sun', halfskuggi: 'Partial shade', skuggi: 'Shade' },
  vetrarthol: { einaer: 'Annual (sown every year)', tviaer: 'Biennial (flowers in the second year)', fjolaer: 'Hardy perennial', vidkvaem: 'Tender (needs shelter or to winter indoors)' },
  hopur: { jurt: 'Herb', tre: 'Tree, shrub or heather', thorungur: 'Seaweed', flett: 'Lichen' },
  flokkur: { grasafraedi: 'Botany', busvaedi: 'Habitats', arstidir: 'Seasons', sveppir: 'Mushrooms', saga: 'History', thjodtru: 'Folklore', pistill: 'Essay', annad: 'Other' },
  uppskriftartegund: { te: 'Tea', krydd: 'Spice', olia: 'Oil', smyrsl: 'Salve', bad: 'Bath', drykkur: 'Drink', annad: 'Other' },
  grunnur: { hefdbundin: 'Tradition', rannsokn: 'Supported by research' },
  nytjar: {
    te: 'Tea',
    matur: 'Food',
    krydd: 'Spice',
    laekningar: 'Remedies',
    litun: 'Dyeing',
    fodur: 'Fodder',
    bad: 'Bath',
    annad: 'Other',
  },
}

export const eiginleikaSvid: Hluti<typeof is.eiginleikaSvid> = {
  blomlitur: {
    merki: 'Flower colour',
    gildi: { hvitur: 'White', gulur: 'Yellow', raudur: 'Red', bleikur: 'Pink', fjolublar: 'Purple', blar: 'Blue', graenn: 'Green', brunn: 'Brown' },
  },
  bladgerd: {
    merki: 'Leaves',
    gildi: { heil: 'Entire and smooth', tennt: 'Toothed', sepott: 'Lobed', samsett: 'Compound or pinnate', mjo: 'Narrow or linear', nalar: 'Needles or scales' },
  },
  haed: {
    merki: 'Height',
    gildi: { lag: 'Under 10 cm', midlungs: '10–30 cm', ha: '30–100 cm', runni: 'Over 1 m (shrub or tree)' },
  },
  busvaedi: {
    merki: 'Where does it grow?',
    gildi: { moi: 'Heath and heather moor', melur: 'Gravel and sand', myri: 'Bog and wetland', lakur: 'Streamside and water', tun: 'Hayfield and grassland', skogur: 'Woodland and scrub', hraun: 'Lava and rocks', fjoll: 'Mountains and highlands', fjara: 'Seashore', byggd: 'Gardens and disturbed ground' },
  },
  blomgun_manudur: {
    merki: 'When does it flower?',
    gildi: { 4: 'April', 5: 'May', 6: 'June', 7: 'July', 8: 'August', 9: 'September' },
  },
  hattlitur: {
    merki: 'Cap colour',
    gildi: { hvitur: 'White', gulur: 'Yellow or orange', brunn: 'Brown', raudur: 'Red', grar: 'Grey', svartur: 'Black', graenn: 'Green' },
  },
  fanir: {
    merki: 'Under the cap',
    gildi: { fanir: 'Gills', pipur: 'Pores', gaddar: 'Spines', slett: 'Smooth or wrinkled' },
  },
}

const fleirtala = (n: number, eintala: string, ft: string) => `${n} ${n === 1 ? eintala : ft}`
const fjoldiOrd = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']

/** Search titles and descriptions (see is.ts). Paths without an entry keep their page title. */
export const leitarvelarSidur: Record<string, { titill?: string; lysing?: string }> = {
  '/': {
    titill: 'Jurtalind – Icelandic medicinal plants and herbalism',
    lysing:
      'Icelandic medicinal and useful wild plants: foraging, herbal teas, salves and old herbal tradition, with photos and sources. By herbalist Guðný Lára.',
  },
  '/skra': {
    titill: 'Plant catalogue – Icelandic useful plants and mushrooms',
    lysing: 'Every Icelandic useful plant and mushroom on Jurtalind, searchable by name and filterable by use, foraging month and family.',
  },
  '/jurtir': {
    titill: 'Plant book – Icelandic wild plants, medicinal herbs and mushrooms',
    lysing: 'Icelandic wild plants, medicinal herbs, useful plants and edible mushrooms: appearance, habitat, foraging season and traditional use.',
  },
  '/greinar': {
    titill: 'Articles and recipes – herbal teas, salves and Icelandic herbalism',
    lysing: 'Articles on Icelandic medicinal plants and herbalism, with recipes for herbal teas, infusions, salves and food from Icelandic nature.',
  },
  '/dagatal': {
    titill: 'Foraging calendar – when to pick Icelandic plants',
    lysing: 'Which plants, berries and mushrooms you can pick in Iceland each month, and which part of the plant to take.',
  },
  '/boka': { titill: 'Book a session with herbalist Guðný Lára' },
  '/grasalaeknir': { titill: 'Herbalist in Iceland – herbal medicine and Icelandic medicinal plants' },
  '/nytjajurtir': { titill: 'Icelandic useful plants – for food, tea, dyeing and medicine' },
  '/eitradar-plontur': { titill: 'Poisonous plants in Iceland – plants and mushrooms to avoid' },
  '/fridadar-plontur': { titill: 'Protected plants in Iceland – list of protected species' },
}

export const vefur: Hluti<typeof is.vefur> = {
  tegundSpurt: {
    titill: 'Questions and answers',
    fleirtala: () => false,
    iSetningu: (heiti: string) => (/^Iceland/.test(heiti) ? heiti : heiti.charAt(0).toLowerCase() + heiti.slice(1)),
    hvenaer: (heiti: string) => `When can you pick ${heiti}?`,
    hvenaerSvar: (bil: string) => `${bil}. The foraging calendar shows what can be picked each month.`,
    hvar: (heiti: string) => `Where can you find ${heiti} in Iceland?`,
    nytjar: (heiti: string) => `How has ${heiti} been used?`,
    nytjarSvar: (_gerd: string, nytjar: string) => `It has been used ${nytjar}.`,
    manudur: (m: string) => m,
    nytjaord: { laekningar: 'in folk medicine', te: 'in tea', matur: 'as food', krydd: 'as a spice', litun: 'for dyeing', fodur: 'as fodder', bad: 'in baths' },
    og: 'and',
    varast: 'What should you watch out for?',
  },
  tegundLeit: {
    laekningajurt: 'medicinal plant',
    tejurt: 'herbal tea',
    matjurt: 'edible wild plant',
    litunarjurt: 'dye plant',
    nytjajurt: 'useful plant',
    matsveppur: 'edible mushroom',
    lysingVidbot: 'Appearance, habitat, foraging season and traditional use.',
  },
  dagatal: {
    hringur: (manudur: string, forn: string) => `Foraging calendar · ${manudur} · ${forn} · `,
    haegt: (manudur: string) => `In ${manudur} you can pick`,
    hvild: (manudur: string) => `In ${manudur} the land rests`,
    fyrirsogn: (heiti: string, adrar: number) =>
      adrar === 0 ? heiti : adrar === 1 ? `${heiti} and one more` : `${heiti} and ${fjoldiOrd[adrar] ?? adrar} more`,
    naestaTinsla: (manudur: string) => `Foraging starts again in ${manudur}`,
    undirtitill: 'Guðný’s foraging calendar',
    nr: (m: number, texti: string) => `No. ${String(m).padStart(2, '0')} — ${texti}`,
    fyrstar: 'First in spring',
    ar: 'Months of the year when something can be picked',
    titill: 'Foraging calendar',
    inngangur:
      'What you can pick now, and when to pick each plant. The times are for South Iceland. Further north and higher up everything starts a few weeks later, and the weather always has the final say.',
    manudirnir: 'Month by month',
    hverJurt: 'When to pick each plant',
    fjoldi: (n: number) => (n === 0 ? 'Nothing to pick' : `${fleirtala(n, 'species', 'species')} to pick`),
    ogFleiri: (n: number) => `and ${n} more`,
    nuna: 'Now',
    manudurMidi: (forn: string) => `${forn} (old Icelandic month) · Foraging calendar`,
    tomur: (manudur: string) => `In ${manudur} the land rests and nothing is listed for picking.`,
    byrjar: 'Starts',
    endar: 'Last month',
    fyrri: 'Previous month',
    naesti: 'Next month',
    allirManudir: 'All months',
    aTegundarsidu: 'Picking time',
    sjaDagatal: 'Foraging calendar',
    tinslulisti: 'Printable picking list',
    listiTitill: (manudur: string) => `Picking list · ${manudur}`,
    listiInngangur: (manudur: string) =>
      `What you can pick in ${manudur}, with a box to tick. Print the list and take it with you on your walk.`,
    aftur: (manudur: string) => `← ${manudur} in the foraging calendar`,
    varast: 'Beware',
    takaMed: 'Take with you',
    takaMedListi: [
      'A basket or paper bags (not plastic; the plants sweat in them)',
      'Sharp scissors or a small knife',
      'Gloves for nettles and thorns',
      'Labels and a pen to mark the bags',
      'Water, a snack and warm clothes',
      'A phone with a map, and tell someone where you are going',
    ],
    reglur: 'Good foraging habits',
    reglurListi: [
      'Only pick what you know for certain.',
      'Never take more than a third of what grows in one place.',
      'Pick away from roads, sprayed fields and where dogs are walked.',
      'Cut rather than pull up by the roots, unless the root is what you want.',
      'Respect nature reserves, landowners and rare species.',
      'Dry or use the plants the same day.',
    ],
  },
  forsidaMerki: 'Jurtalind, home page',
  farAdEfni: 'Skip to content',
  valmynd: 'Menu',
  sidur: {
    jurtir: 'Plant book',
    skra: 'Plant catalogue',
    um: 'About Jurtalind',
    gottAdVita: 'Good to know',
    grasavis: 'Grasavís',
    efni: 'Articles and recipes',
  },
  valmyndarheiti: { grasavis: 'Games' },
  forsidaLeikir: {
    draga: 'Draw a card',
    leikur: 'Game',
    byrja: 'Start the game',
  },
  deila: {
    merki: 'Share',
    deila: 'Share…',
    netfang: 'Email',
    prenta: 'Print',
    leikur: (stig: number, hamark: number) => `I scored ${stig} out of ${hamark} in “Do you know this plant?” on Jurtalind. Can you beat it?`,
  },
  kynningar: {
    merki: 'With Guðný Lára',
    atridi: [
      { nafn: 'Armonia', logo: '/myndir/armonia-logo.svg', logoBreidd: 484, slod: 'https://armonia.is', len: 'armonia.is', mynd: '/myndir/kynning-armonia.webp', myndTexti: 'A gong being played during a sound healing', texti: 'Sound healing, meditation and kirtan in Selfoss, for individuals and groups. Private sessions, day trips and stays in nature.' },
      { nafn: 'Armonia Retreats', logo: '/myndir/armonia-retreats-logo.svg', logoBreidd: 855, slod: 'https://www.retreatsiceland.com', len: 'retreatsiceland.com', mynd: '/myndir/kynning-retreats.webp', myndTexti: 'Northern lights over a glacier lagoon', texti: 'Day retreats and longer stays in Grímsnes: sound healing, meditation, cacao and fire ceremonies.' },
    ],
  },
  verkfaeri: {
    jurtabokVerkfaeri: 'Plant book tools',
    skra: { titill: 'Plant catalogue', lysing: 'Every plant and mushroom, searchable by use, foraging season and family, or sorted by use.' },
    nytjajurtir: { titill: 'Icelandic useful plants', lysing: 'Medicinal plants, herbal teas, wild food, berries, spices and dye plants, sorted by use.' },
    greina: { titill: 'What plant is this?', lysing: 'Tick what you see and get the most likely species.' },
    dagatal: { titill: 'Foraging calendar', lysing: 'What can be picked each month, by part of the plant.' },
    raektun: { titill: 'The growing calendar', lysing: 'When to sow, plant out and harvest in the garden and on the windowsill.' },
    leikur: { titill: 'Do you know this plant?', lysing: 'Ten plants, three levels and two hints. Collect points and earn a title.' },
    grasavis: { titill: 'Grasavís – draw a card', lysing: 'Draw one card or three and receive advice and a question from the plants.' },
    leikir: 'Jurtalind games',
    leikirTitill: 'Games',
    leikirInngangur: 'Learn to recognise the plants through play, or draw a card from Grasavís and pause for a moment.',
    jurtabokinSjalf: 'All plants',
    opnaJurtabokina: 'Open the plant book',
    flokkar: { '': 'All', jurt: 'Herbs', tre: 'Trees and heather', ber: 'Berries', thorungur: 'Seaweed', flett: 'Lichens', sveppur: 'Mushrooms', gardur: 'The garden', varist: 'Beware' },
    flokkarMerki: 'Show',
    gardurTexti: 'Medicinal herbs, tea and culinary herbs, vegetables and berries that can be grown in Iceland, in a garden or on a windowsill. Each page has growing tips and when to sow, plant out and harvest.',
    jurtabokUndirtitill: 'Icelandic herbs and plants',
    varistTexti:
      'Poisonous plants and fungi that are good to know, so you don’t pick them by mistake, and protected species that must not be picked in the wild.',
    ekkertIFlokki: 'No species in this category yet.',
    efnisgerdir: { '': 'All', greinar: 'Articles', uppskriftir: 'Recipes' },
    efnisgerdEintala: { greinar: 'Article', uppskriftir: 'Recipe' },
    undirflokkarMerki: 'Category',
    ekkertEfni: 'Nothing in this category yet.',
  },
  upplysingar: {
    fyrirvari: 'Disclaimer: this is information, not medical advice',
  },
  lesaMeira: 'Read more',
  allar: { jurtir: 'The whole plant book', greinar: 'All articles and recipes' },
  ekkertEnn: 'Nothing here yet.',
  leit: {
    titill: 'Search',
    reitur: 'Search the plants',
    hnappur: 'Search',
    inngangur: 'Search the plants, mushrooms, articles and recipes. Plants can be found by English, Latin or Icelandic name.',
    fjoldi: (n: number, q: string) => `${n} ${n === 1 ? 'result' : 'results'} for “${q}”`,
    ekkert: (q: string) => `Nothing found for “${q}”.`,
    abending: 'Try another or shorter word, for example the name of a plant.',
    flokkar: { jurtir: 'Plant', uppskriftir: 'Recipe', greinar: 'Article' },
  },
  skra: {
    fyrirsogn: 'Plant catalogue',
    eftirNotkun: 'Sorted by use:',
    leit: 'Search by name',
    leitHjalp: 'English, Latin or Icelandic name',
    nytjar: 'Uses',
    manudur: 'In season in',
    aett: 'Family',
    riki: 'Plants or mushrooms',
    allt: 'All',
    allar: 'All',
    hvenaer: 'Any time',
    sia: 'Filter',
    hreinsa: 'Clear filters',
    fjoldi: (n: number) => (n === 1 ? '1 species' : `${n} species`),
    ekkert: 'No species match these filters.',
    abending: 'Try removing a filter or searching for part of the name.',
    sveppur: 'Mushroom',
    sidaAf: (s: number, af: number) => `Page ${s} of ${af}`,
    fyrri: 'Previous page',
    naesta: 'Next page',
    sveppavarud:
      'Never eat a mushroom identified from a website or a photo. Many edible mushrooms have poisonous look-alikes. Have an experienced mycologist confirm the identification before eating anything.',
  },
  grasalaeknir: {
    titill: 'Herbal medicine',
    lysing:
      'What does a herbalist do? Herbal medicine in Iceland, its long tradition, and sessions with herbalist Guðný Lára in Grímsnes, by phone or by video call.',
    inngangur:
      'A herbalist uses medicinal plants to support health and wellbeing. Here you can read about herbal medicine, its Icelandic tradition and sessions with herbalist Guðný Lára.',
    meginmal: [
      '## What does a herbalist do?',
      'A herbalist works with medicinal plants: teas, decoctions, tinctures, salves and compresses. Herbal medicine looks at the whole person, diet, sleep, stress and way of life, and chooses plants that support what that person needs.',
      'A herbalist does not diagnose illness and does not replace a doctor, but can work with people alongside conventional healthcare.',
      '## Herbal medicine in Iceland',
      'Icelanders have long used plants as medicine. Björn Halldórsson wrote *Grasnytjar* (On the uses of plants) in 1783, and many of the plants he describes are still used today: [yarrow](/jurtir/vallhumall), [arctic thyme](/jurtir/blodberg), [angelica](/jurtir/aetihvonn), [lady’s mantle](/jurtir/mariustakkur) and [Iceland moss](/jurtir/fjallagros).',
      '[Icelandic useful plants](/nytjajurtir) sorts the plants by use, and the [plant book](/jurtir) describes each one with its foraging season and traditional uses.',
      '## A session with Guðný Lára',
      'Guðný Lára Gunnarsdóttir completed a two-year training in herbal medicine at the HerbWoman™ school of herbalism. Her final project, [*Roots of knowledge*](/greinar/raetur-thekkingar-tiu-islenskar-laekningajurtir), compares traditional knowledge of ten Icelandic medicinal plants with modern research.',
      'In a session you can talk about health and wellbeing in relation to plants: teas, decoctions and salves from Icelandic plants, and how to pick, dry and store them. You can meet in Grímsnes in South Iceland, by phone or by video call, so it does not matter where you live.',
    ].join('\n\n'),
    boka: 'Book a session with Guðný Lára',
    tengill: 'What does a herbalist do? →',
    spurtTitill: 'Questions and answers',
    spurt: [
      {
        s: 'Does a herbalist replace a doctor?',
        svar: 'No. A herbalist does not diagnose illness or prescribe medicines. If you have an illness, are pregnant or take medication, talk to your doctor before using herbs, as some plants can affect how medicines work.',
      },
      {
        s: 'What is natural medicine?',
        svar: 'Natural medicine is a broad term for approaches based on nature, such as diet, exercise, time outdoors and plants. Herbal medicine is the part of it that works with plants.',
      },
      {
        s: 'Can I book a session from abroad?',
        svar: 'Yes. Sessions can be in person in Grímsnes, by phone or by video call.',
      },
      {
        s: 'Can I pick medicinal plants in Iceland?',
        svar: 'Most Icelandic medicinal plants can be picked in moderation for your own use. The foraging calendar shows when each plant is best picked. Never take more than you need, respect protected areas and never pick a plant you cannot identify with certainty.',
      },
      {
        s: 'What does the Icelandic word grasalæknir mean?',
        svar: 'Grasalæknir is the Icelandic word for a herbalist. It means literally “herb doctor”: the word gras used to mean plants and herbs in general.',
      },
    ],
  },
  fridadar: {
    titill: 'Protected plants in Iceland',
    lysing:
      'Which plants are protected in Iceland? A list of all 47 protected vascular plants under notice no. 1385/2021, with Red List category and habitats, and what protection means for foraging.',
    inngangur:
      'In Iceland, 47 species of vascular plants are protected by law, along with 45 species of moss and 62 species of lichen. They are rare species with few sites that are threatened according to the Red List. The protection applies wherever they grow in the wild.',
    hvadTitill: 'What does protection mean?',
    hvad: 'Anyone may walk where protected plants grow, but **harming them is forbidden**: breaking off shoots, leaves, flowers or roots, trampling them or digging them up. Protected plants should never be picked, whether for food, tea or medicine. If you are not sure which plant you have, leave it be.',
    aJurtalind: 'Protected species in the plant book',
    aJurtalindTexti: 'Two protected species are in the plant book, because they have been used in the past. They must not be picked in the wild.',
    listiTitill: 'All protected vascular plants',
    listiTexti: 'The list is from Annex I of notice no. 1385/2021. Plant names are in Icelandic and Latin. The Red List categories are explained further down.',
    dalkar: { tegund: 'Species', algengi: 'Frequency', valisti: 'Red List', vaxtarstadir: 'Habitat' },
    algengi: {
      mjogSjaldgaef: 'Very rare',
      sjaldgaef: 'Rare',
      nokkudSjaldgaef: 'Fairly rare',
      likleguSjaldgaef: 'Probably rare',
      takmorkud: 'Limited distribution',
    },
    valisti: {
      IBH: 'Critically endangered',
      IH: 'Endangered',
      IYH: 'Vulnerable',
      INH: 'Near threatened',
      UO: 'Data deficient',
    },
    valistiStutt: { IBH: 'CR', IH: 'EN', IYH: 'VU', INH: 'NT', UO: 'DD' },
    mosarTitill: 'Protected mosses and lichens',
    mosar: (mosar: number, flettur: number) =>
      `In addition to the vascular plants, ${mosar} species of moss and ${flettur} species of lichen are protected, most of them very rare and many growing by geothermal heat, on birch or on rocks. Iceland moss and other common useful lichens are not on the list. The full list is in the notice itself.`,
    valistiTitill: 'The Red List',
    valistiTexti:
      'The Icelandic Institute of Natural History publishes a Red List of species under threat, following the criteria of the International Union for Conservation of Nature (IUCN). The vascular plant Red List was last published in 2018. The categories in the table are:',
    heimildirTitill: 'Sources',
    heimildir: [
      { texti: 'Notice no. 1385/2021 on the protection of vascular plants, mosses and lichens (in Icelandic)', slod: 'https://ust.is/library/sida/Nattura/Pl%c3%b6ntufri%c3%b0un.pdf' },
      { texti: 'Red Lists and protection – Icelandic Institute of Natural History (in Icelandic)', slod: 'https://www.natt.is/is/grodur/valistar-og-fridun' },
    ],
    spurtTitill: 'Questions and answers',
    spurt: [
      {
        s: 'Which plants are protected in Iceland?',
        svar: '47 species of vascular plants are protected under notice no. 1385/2021, for example lingonberry, wood sorrel, burnet rose, aspen, bog rosemary, Primula stricta, ragged robin and stag’s-horn clubmoss, and many rare ferns and sedges. In addition, 45 species of moss and 62 species of lichen are protected.',
      },
      {
        s: 'May protected plants be picked?',
        svar: 'No. Breaking off shoots, leaves, flowers or roots of protected plants, trampling them, digging them up or harming them in any other way is forbidden. You may, however, walk where they grow.',
      },
      {
        s: 'Is lingonberry protected in Iceland?',
        svar: 'Yes. Lingonberry is protected in Iceland and listed as near threatened. It grows wild in only a few places, mostly in East Iceland, and should not be picked.',
      },
      {
        s: 'What is the Red List?',
        svar: 'The Red List is the Icelandic Institute of Natural History’s register of organisms that are under threat, endangered or extinct. The vascular plant Red List was last published in 2018 and follows IUCN criteria.',
      },
      {
        s: 'Is Iceland moss protected?',
        svar: 'No, Iceland moss is common and not protected. The protected lichens are rare species, most of them on birch, on rocks or by geothermal heat.',
      },
    ],
    fyrirvari: 'The list follows notice no. 1385/2021. The Icelandic Institute of Natural History provides further information on the species.',
  },
  eitradar: {
    titill: 'Poisonous plants in Iceland',
    lysing:
      'Poisonous plants and mushrooms in Iceland: which wild plants and fungi are poisonous, what is easily confused, what is toxic to dogs and cats, and what to do if poisoning is suspected.',
    inngangur:
      'Few wild plants in Iceland are very poisonous, but some are, and some mushrooms can be deadly. These are the species in the plant book that are poisonous or resemble poisonous species, so you can recognise them and avoid mistakes. Click a species for photos, features and what to watch out for.',
    neydTitill: 'If poisoning is suspected',
    neyd: 'Call the **Poison Information Centre at Landspítali, +354 543 2222**, or **112** if the person is very unwell. Bring the plant or mushroom, or a photo of it, if you can. If an animal has eaten something suspicious, contact a vet.',
    flokkar: [
      {
        lykill: 'jurtir',
        titill: 'Poisonous wild plants',
        texti: 'These plants grow wild in Iceland and are poisonous, at least in part. In Nootka lupin it is the seeds and pods. Meadow buttercup also irritates the skin.',
        slugs: ['ferlaufungur', 'brennisoley', 'hofsoley', 'helluhnodri', 'lupina', 'litunarjafni'],
      },
      {
        lykill: 'sveppir',
        titill: 'Poisonous mushrooms',
        texti: 'Funeral bell is deadly and fly agaric causes serious poisoning. Common ink cap is poisonous if alcohol is taken with it, even several days later. Never eat a mushroom unless you are sure what it is.',
        slugs: ['vidarkveif', 'berserkjasveppur', 'slottblekill', 'trjonupedla'],
      },
      {
        lykill: 'sveipjurtir',
        titill: 'Umbellifers: easily confused',
        texti: 'Angelicas, caraway and lovage are useful plants of the carrot family, but some umbellifers are poisonous and some deadly abroad. Never pick a wild umbellifer unless you are sure. The sap of garden angelica and wild angelica can also cause sunburn-like skin reactions (phototoxicity).',
        slugs: ['aetihvonn', 'geithvonn', 'saehvonn', 'kumen', 'skessujurt'],
      },
      {
        lykill: 'likjast',
        titill: 'Edible mushrooms with poisonous lookalikes',
        texti: 'These mushrooms are edible but can resemble poisonous or deadly ones. A young puffball can look like a young Amanita, a green-cracking russula like a death cap, and a shaggy ink cap like a common ink cap. Read the features carefully on each mushroom’s page.',
        slugs: ['fotgima', 'perlufisi', 'perufisi', 'mjukfisi', 'graenhnefla', 'tunkempa', 'ullserkur'],
      },
      {
        lykill: 'gardur',
        titill: 'In the garden and kitchen',
        texti: 'Some vegetables are partly poisonous: green potatoes, sprouts, potato leaves and berries, rhubarb leaves and bitter courgettes.',
        slugs: ['kartafla', 'rabarbari', 'kurbitur'],
      },
      {
        lykill: 'dyr',
        titill: 'Toxic to dogs and cats',
        texti: 'Onion-family plants are toxic to dogs and cats, whether wild or grown.',
        slugs: ['villilaukur', 'graslaukur', 'matlaukur'],
      },
    ],
    spurtTitill: 'Questions and answers',
    spurt: [
      {
        s: 'Which plants are poisonous in Iceland?',
        svar: 'Among wild plants, herb paris, meadow buttercup, marsh marigold, biting stonecrop and alpine clubmoss are poisonous, as are the seeds and pods of Nootka lupin. Among mushrooms, the funeral bell is deadly, and fly agaric, common ink cap and liberty cap are poisonous. The list covers species in the plant book, not every poisonous plant in the country, for example not ornamental garden plants or houseplants.',
      },
      {
        s: 'What should I do if poisoning is suspected?',
        svar: 'Call the Poison Information Centre at Landspítali on +354 543 2222, or 112 if the person is very unwell. Bring the plant or mushroom, or a photo of it, if you can.',
      },
      {
        s: 'Which mushrooms are poisonous in Iceland?',
        svar: 'The funeral bell is deadly, and fly agaric, common ink cap and liberty cap are poisonous. Common ink cap causes poisoning if alcohol is taken with it. Some edible mushrooms, such as puffballs and green-cracking russula, can resemble deadly Amanitas.',
      },
      {
        s: 'Is lupin poisonous?',
        svar: 'The seeds and pods of Nootka lupin are poisonous because of bitter lupin alkaloids, which can cause nausea, dizziness and heart rhythm disturbances.',
      },
      {
        s: 'Which plants are toxic to dogs and cats?',
        svar: 'Onion-family plants such as chives, onions and field garlic are toxic to dogs and cats. Many ornamental plants and houseplants are too. If your animal has eaten something suspicious, it is best to contact a vet.',
      },
    ],
    fyrirvari: 'The list is not complete and is no substitute for medical advice. It covers species in the plant book.',
  },
  nytjajurtir: {
    titill: 'Icelandic useful plants',
    tengill: 'Icelandic useful plants by use →',
    lysing:
      'A guide to Iceland’s useful wild plants by use: medicinal plants, herbal teas, wild food, berries, spices, dye plants, seaweed and edible mushrooms.',
    inngangur:
      'Icelanders have used wild plants for food, tea, dyeing and medicine since the settlement. Here the useful plants are sorted by what they have been used for. Click a plant to read about its appearance, habitat, foraging season and traditional use.',
    flokkar: [
      { lykill: 'laekning', titill: 'Medicinal plants', texti: 'Plants used in Icelandic folk medicine. Each plant’s page describes its traditional uses and what research says.', slugs: ['vallhumall', 'blodberg', 'aetihvonn', 'mariustakkur', 'fjallagros', 'burnirot', 'mjadurt', 'brenninetla', 'horbladka', 'vegbreida', 'sortulyng', 'einir', 'baldursbra', 'tunfifill', 'blodkollur', 'augnfro'] },
      { lykill: 'te', titill: 'Herbal teas', texti: 'Plants dried for tea, often called Icelandic herbal tea.', slugs: ['blodberg', 'holtasoley', 'mariustakkur', 'vallhumall', 'birki', 'mjadurt', 'vatnamynta', 'fjallagros', 'kloelfting'] },
      { lykill: 'matur', titill: 'Wild food', texti: 'Leaves, stems, roots and lichens that have been eaten, often to stretch flour and for fresh greens in spring.', slugs: ['fjallagros', 'aetihvonn', 'skarfakal', 'hundasura', 'olafssura', 'njoli', 'tunfifill', 'brenninetla', 'villilaukur', 'melgresi', 'kornsura'] },
      { lykill: 'ber', titill: 'Berries', texti: 'The berries picked in late summer and autumn.', slugs: ['blaber', 'adalblaber', 'kraekilyng', 'hrutaber', 'jardarber', 'reynivid'] },
      { lykill: 'krydd', titill: 'Spices', texti: 'Wild plants that add flavour to food.', slugs: ['kumen', 'blodberg', 'einir', 'villilaukur', 'vatnamynta', 'ilmreyr'] },
      { lykill: 'litun', titill: 'Dye plants', texti: 'Plants used to dye yarn and cloth.', slugs: ['litunarjafni', 'gulmadra', 'beitilyng', 'sortulyng', 'birki', 'mjadurt'] },
      { lykill: 'fjara', titill: 'From the shore', texti: 'Seaweed and shore plants used for food and fodder.', slugs: ['sol', 'fjorugros', 'beltisthari', 'marinkjarni', 'purpurahimna', 'skarfakal'] },
      { lykill: 'sveppir', titill: 'Edible mushrooms', texti: 'Edible mushrooms that grow wild in Iceland. Read about their poisonous look-alikes before you pick. [All mushrooms](/jurtir?flokkur=sveppir).', slugs: ['kantarella', 'furusveppur', 'lerkisveppur', 'kongssveppur', 'gulbroddi', 'kualubbi', 'gorkula'] },
    ],
  },
  timabokun: {
    hnappur: 'Book a session with Guðný Lára',
    hnappurStuttur: 'Book a session',
    titill: 'Book a session with Guðný Lára',
    inngangur:
      'Would you like a session with Guðný Lára, herbalist? Do you have questions about health or the healing power of nature? Send a request and tell us briefly what you would like to talk about. Guðný Lára will contact you and you will find a day and time that suits you. Sessions can be held in English.',
    nafn: 'Name',
    netfang: 'Email',
    simi: 'Phone (optional)',
    hvernig: 'How would you like to meet?',
    hvernigValkostir: { stadnum: 'In person', sima: 'By phone', fjarfundi: 'Video call', skiptir_ekki: 'Doesn’t matter' },
    dagsetning: 'A day that suits you (optional)',
    timi: 'Time of day that suits',
    timiValkostir: { morgun: 'Morning', eftir: 'Afternoon', kvold: 'Evening' },
    dagar: 'Other days or times that suit (optional)',
    dagarHjalp: 'For example “weekdays after 4 pm” or “any day next week”.',
    erindi: 'What would you like to talk about?',
    erindiHjalp: 'A few words are enough. Only Guðný Lára sees this.',
    samthykki: 'I agree that Guðný Lára keeps this information in order to contact me about the session.',
    yfirferd: 'None of this appears on the website. The booking is not confirmed until Guðný Lára has been in touch.',
    senda: 'Send request',
    takk: 'Thank you, your request has arrived',
    takkTexti: 'Guðný Lára will contact you by email or phone to find a day and time that suits you both.',
    aForsidu: 'Back to the home page',
    umTitill: 'About Guðný Lára',
    um: [
      'Guðný Lára Gunnarsdóttir is a herbalist, Reiki master and sound healer, and teaches yoga nidra and yin yoga. She completed a two-year training in herbal medicine at the HerbWoman™ school of herbalism, where she wrote her final project [*Rætur þekkingar*](/skjol/raetur-thekkingar.pdf) (Roots of knowledge), a materia medica of ten Icelandic medicinal plants comparing traditional knowledge with modern research. Before that she studied teaching at the University of Akureyri, made her own herbarium, joined herb walks and courses and studied Chinese medicine.',
      'Her love of plants goes back to childhood: her grandmother taught her to recognise wild thyme, birch and Iceland moss, and she grew up with gardening and farm life in Grímsnes, with roots in the East Fjords.',
      'Guðný runs Armonia with Stefán in Grímsnes, South Iceland. There they offer sound healing with gongs and singing bowls, Reiki, meditation and stays in Icelandic nature, at [armonia.is](https://armonia.is) and [retreatsiceland.com](https://retreatsiceland.com).',
      '## What we can talk about',
      '- Health and wellbeing in connection with plants and the healing power of nature\n- Teas, decoctions and salves from Icelandic plants\n- Picking, drying and storing\n- Sound healing and relaxation',
      'A session with a herbalist does not replace medical care.',
    ].join('\n\n'),
  },
  utbreidsla: {
    titill: 'Distribution',
    texti: (reitir: number) => `Recorded in ${fleirtala(reitir, 'square', 'squares')} (10 × 10 km) around Iceland.`,
    engin: 'No open distribution records were found for this species.',
    kortTitill: (heiti: string, reitir: number) => `Map of Iceland showing the distribution of ${heiti} in ${reitir} squares`,
    heimild: 'Source: records from the Icelandic Institute of Natural History and others on GBIF.org (CC BY 4.0), counted in 10 km squares.',
    gbif: 'See the records on GBIF',
    skyringUtbreidsla: 'Distribution according to the Icelandic Institute of Natural History',
    skyringFundir: 'Readers’ finds',
  },
  grasavis: {
    draga: 'Draw a card',
    dragaDagsins: 'Draw today’s plant',
    annad: 'Draw another card',
    heilraedi: 'Your advice',
    spurning: 'The plant’s question',
    jurtabok: (heiti: string) => `${heiti} in the plant book`,
    engin: 'The cards are not ready yet. Come back soon.',
    titill: (heiti: string, thema: string) => `${heiti} · ${thema}`,
    lestur: {
      titill: 'Three-card reading',
      inngangur: 'Three plants, three questions. Read the cards in order and see what they say together.',
      kynning: 'Think of what is on your mind and draw three cards. Each one answers its own question.',
      stodur: ['What is taking root?', 'What needs care?', 'What can I let go of?'] as const,
      draga: 'Draw three cards',
      nyr: 'New reading',
    },
  },
  leikur: {
    titill: 'Do you know this plant?',
    inngangur: 'Ten photos of Icelandic plants. How many do you know? You get points for every right answer and can ask for hints if you are unsure. Nothing is saved.',
    veldErfidleika: 'Choose a level',
    erfidleikar: {
      lett: { heiti: 'Easy', lysing: 'Three names, each from a different family.' },
      venjulegt: { heiti: 'Normal', lysing: 'Four names, often one from the same family.' },
      erfitt: { heiti: 'Hard', lysing: 'Six names, most from the same family.' },
    },
    reglur: [
      'A right answer gives 3 points.',
      'The first hint gives the family and habitat and costs 1 point. The second gives the first letter and costs another.',
      'A wrong answer gives no points, but you learn what tells the plants apart.',
    ],
    fjoldiJurta: (n: number) => `${n} plants are in the game.`,
    spurning: 'Which plant is in the photo?',
    myndAlt: 'The plant to recognise',
    spurningAf: (nr: number, af: number) => `Question ${nr} of ${af}`,
    stigSamtals: (n: number) => fleirtala(n, 'point', 'points'),
    iRod: (n: number) => `${n} right in a row`,
    gefur: (n: number) => `A right answer gives ${fleirtala(n, 'point', 'points')}.`,
    visbending1: 'Get a hint',
    visbending2: 'Another hint',
    visAett: (aett: string) => `Family or group: ${aett}.`,
    visBusvaedi: (bus: string) => `Habitat: ${bus.charAt(0).toUpperCase() + bus.slice(1)}.`,
    visEngin: 'No hint about family or habitat is recorded.',
    visStafur: (stafur: string, lengd: number) => `The Icelandic name starts with “${stafur}” and has ${lengd} letters.`,
    svara: 'Answer',
    rett: 'Right!',
    rangt: 'Not quite.',
    fekkStig: (n: number) => `+${fleirtala(n, 'point', 'points')}`,
    rettSvar: (heiti: string) => `This is ${heiti}.`,
    thuValdir: (heiti: string) => `You chose ${heiti}.`,
    rettMerki: 'right answer',
    thittVal: 'your choice',
    hjalpar: 'How to recognise it',
    munur: 'Features that would have helped',
    lesaMeira: (heiti: string) => `Read about ${heiti}`,
    naesta: 'Next plant',
    sjaNidurstodu: 'See the result',
    lokid: (erfidleiki: string) => `Round finished · ${erfidleiki}`,
    nafnbaetur: ['Seed', 'Sprout', 'Bud', 'In full bloom', 'Herb sage'],
    lokTexti: (stig: number, af: number, rett: number, besta: number) =>
      `${stig} points out of ${af}. You knew ${rett} of 10 plants${besta >= 2 ? `, and ${besta} in a row at best` : ''}.`,
    jurtirnar: 'The plants in this round',
    stigStutt: (n: number) => fleirtala(n, 'point', 'points'),
    misstAf: 'Next time!',
    ohekkt: 'A plant no longer in the game',
    aftur: 'Play again',
    profa: (heiti: string) => `Try ${heiti.toLowerCase()}`,
    veldu: 'Choose one name.',
    fair: 'The game starts when more plants have a photo.',
    tengill: 'Do you know this plant? A game',
    sveppir: 'Mushrooms are not in the game. Telling edible mushrooms from poisonous ones is no game.',
  },
  greina: {
    titill: 'What plant is this?',
    inngangur: 'Tick what you see and get the species that fit best. You don’t need to fill in everything, and one wrong guess won’t rule out the right species.',
    riki: 'What did you find?',
    rikiKostir: { '': 'Anything', jurt: 'A plant', sveppur: 'A mushroom' },
    leita: 'Show species',
    hreinsa: 'Start again',
    veldu: 'Choose at least one feature.',
    ekkert: 'No species fits what you chose. Try removing something.',
    fjoldi: (n: number) => (n === 1 ? '1 species fits' : `${n} species fit`),
    passar: (x: number, y: number) => `Fits ${x} of ${y}`,
    berduSaman: 'Beware',
    enginGogn: 'Features have not been recorded for the species yet.',
    skrad: (n: number) => `Features are recorded for ${fleirtala(n, 'species', 'species')}.`,
    abending: 'Always compare with the description and photo on the species page.',
    tengill: 'What plant is this? Identify by features',
  },
  tinsla: 'Picking time',
  raektun: {
    titill: 'Growing',
    uppskera: 'Harvest',
    forraektun: 'Sow indoors',
    saningUti: 'Sow outdoors',
    utplontun: 'Plant out',
    birta: 'Light',
    liftimi: 'Life cycle',
    rad: 'Growing tips',
    sjaDagatal: 'The growing calendar',
    dagatalTitill: 'The growing calendar',
    dagatalInngangur:
      'What to do in the garden and on the windowsill each month: when to sow indoors, sow outdoors, plant out and harvest. The timing is based on South Iceland. Further north and higher up everything is a few weeks later, and after a cold spring it pays to wait.',
    manudurMidi: (forn: string) => `${forn} · The growing calendar`,
    ekkert: 'Nothing is listed for this month.',
    fjoldi: (n: number) => (n === 0 ? 'Nothing to do' : `${n} ${n === 1 ? 'species' : 'species'}`),
    raemaMerki: (verk: string, bil: string) => `${verk}: ${bil}`,
  },
  tinslaNuna: 'In season now',
  varud: 'Caution:',
  aett: 'Family',
  nytjar: 'Uses',
  onnurHeiti: 'Other names',
  einkenni: 'Features',
  busvaedi: 'Habitat',
  frodleikur: 'Lore',
  heimildir: 'Sources',
  hraefni: 'Ingredients',
  adferd: 'Method',
  tengdarTegundir: 'Species',
  fannstEkki: 'Page not found',
  fannstEkkiTexti: 'Perhaps it has moved or is not ready yet.',
  aForsidu: 'Home',
  mynd: 'Photo',
  myndaheimildir: 'Photos and licences',
  myndaheimildirInngangur: 'Photos not taken by Guðný are published with the permission of their authors under Creative Commons, or are in the public domain. Here are their authors and licences.',
  heimildMyndar: 'Source',
  fotur: {
    samband: 'Get in touch',
    hofundarrettur: (ar: number) => `© ${ar} Armonia ehf. All rights reserved.`,
    smidad: 'Website by',
    breyta: 'Edit',
    myndaheimildir: 'Photos and licences',
    gottAdVita: 'Good to know',
    personuvernd: 'Privacy',
  },
}

export const sjalfgefinUmMynd: Hluti<typeof is.sjalfgefinUmMynd> = {
  alt: 'Guðný Lára Gunnarsdóttir',
}

/** English defaults for the texts Guðný can edit in admin (her edits apply to the Icelandic site only). */
export const textar: Partial<Record<(typeof is.breytanlegirTextar)[number]['lykill'], string>> = {
  'forsida.titill_a': 'What',
  'forsida.titill_b': 'nature provides',
  'forsida.inngangur':
    'Knowledge of Iceland’s flora and the healing power of nature: a guide to Icelandic plants and mushrooms, with sources and photos, by herbalist Guðný Lára Gunnarsdóttir.',
  'forsida.hnappur': 'Open the plant book',
  'forsida.jurtabok_titill': 'Explore the plants',
  'forsida.jurtabok_texti': 'One page for each plant and mushroom, and tools to find what you are looking for: what is in season now and which plant you found.',
  'forsida.jurtir_titill': 'In season now',
  'forsida.tinsla_virding': 'Only pick where the plant is plentiful, and never more than a third of any plant.',
  'forsida.grasavis_titill': 'Cards and games',
  'forsida.grasavis_texti': 'Draw a card from Grasavís and receive advice and a question from the plants, or try the game and see how many plants you know.',
  'forsida.greinar_titill': 'New articles',
  'sidur.efni_inngangur':
    'Articles on botany, nature, history and folklore, and recipes for teas, spices, oils, salves and baths from what nature provides.',
  'sidur.grasavis_inngangur':
    'Plant cards from Icelandic nature. Think of something on your mind and draw a card. The advice grows from something you can see on the plant itself, so you learn to recognise it at the same time.',
  'um.titill': 'About Jurtalind',
  'um.inngangur':
    'The personal plant website of Guðný Lára Gunnarsdóttir, herbalist: meet a plant on a walk, then try making something from it at home.',
  'um.meginmal': [
    '## Guðný Lára',
    'There is something about the scent of wild thyme that takes me straight back to childhood. Back out on the heath with my grandmother, when the world was full of wonders. She taught me to recognise the plants and to notice the birds, the animals and all the small signs nature sends us, if we take the time to listen and look.',
    'My family’s roots are in the East Fjords – my mother is from Seyðisfjörður and my father from Reyðarfjörður – but I also grew up in Grímsnes and know the mountains there like the back of my hand. My mother worked as a gardener at Sólheimar, and together we grew trees, herbs and flowers on a slope by the farm. Later I worked in organic farming myself at Skjól Skyggnis.',
    'During my teacher training at the University of Akureyri I made my own herbarium, which I still have. Later I joined herb walks and courses, studied Chinese medicine and finally completed a two-year training in herbal medicine at the HerbWoman school of herbalism. My final project there, [Rætur þekkingar](/skjol/raetur-thekkingar.pdf) (Roots of knowledge), is a materia medica of ten Icelandic medicinal plants.',
    'I am also a musician, a yoga teacher (Nidra and Yin) and an artist. With Stefán Örn I hold kirtan, sound healing and retreats in Grímsnes. More at [armonia.is](https://armonia.is) and [retreatsiceland.com](https://retreatsiceland.com).',
    '## Sound healing, Reiki and yoga',
    'Besides herbalism I am a Reiki master and sound healer, and I teach yoga nidra and yin yoga. In sound healing I play gongs and singing bowls while you lie down and rest, and the sound helps body and mind relax. Reiki is gentle healing with the hands, and yoga nidra and yin yoga are slow, deep relaxation and stretching. At Armonia in Grímsnes we welcome individuals and groups for private sessions, day trips and longer stays in nature.',
    '## Book a session',
    'In a session we can talk about health and wellbeing in connection with plants and the healing power of nature; teas, decoctions and salves from Icelandic plants; picking, drying and storing – or share a moment of sound healing and relaxation. A session with a herbalist does not replace medical care. [Send a request](/boka) and I will be in touch.',
  ].join('\n\n'),
  'sidur.skra_inngangur':
    'Every plant and mushroom in Jurtalind. Search by English, Latin or Icelandic name, or filter by use, foraging month and family.',
  'sidur.jurtir_inngangur':
    'Icelandic useful plants and mushrooms with a history: plants people have picked for centuries for food, tea, dyeing and for health and healing, as described in the old books and folk tradition. One page for each species: features, habitat, picking time, old remedies and what to beware of.',
  'sidur.boka_um': vefur.timabokun!.um!,
  'sidur.boka_inngangur':
    'Would you like a session with Guðný Lára, herbalist? Do you have questions about health or the healing power of nature? Send a request and tell us briefly what you would like to talk about. Guðný Lára will contact you and you will find a day and time that suits you. Sessions can be held in English.',
  'sidur.personuvernd': [
    'Jurtalind is run by Armonia ehf. This page explains what information the website stores about you and how you can have it deleted.',
    '## When you browse the website',
    'The website uses no cookies to track you and no advertising. To see how many people visit, we use Cloudflare Web Analytics, which counts page views without cookies, does not store your IP address and does not follow you across websites. The website is hosted by Cloudflare, which like any host sees your IP address when you load a page. That is why the website needs no cookie banner.',
    '## When you book a session',
    'When you request a session with Guðný Lára we store your name, email, phone number if you give it, how and when you would like to meet and what you write about your request. None of it appears on the website. It is only used to contact you about the session and is deleted when no longer needed.',
    '## Deleting your data',
    'You can write to [armonia@armonia.is](mailto:armonia@armonia.is) and ask for data about you to be deleted, or to see it.',
    '## Backups',
    'A weekly backup of the database is kept for three months. Anything you delete disappears from the backups within that time.',
  ].join('\n\n'),
  'fotur.lysing': 'An Icelandic plant website by herbalist Guðný Lára.',
}
