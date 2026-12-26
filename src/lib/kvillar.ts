// Samheiti í leitinni eftir kvillum (/notkun, SPEC.md 6c). Fólk leitar að „magaverk“ en
// kvillarnir heita „Meltingartruflanir“ eða „Vindgangur og uppþemba“. Hver hópur tengir
// algeng orð (byrjun orðs, á forminu sem leitartexti() skilar) við byrjanir í heiti kvillans.
// `almennt`: hópurinn gildir aðeins ef orðið byrjar á lyklinum, svo „magaverkur“ eða „hálsbólga“
// fái ekki alla verki eða bólgur.
const hopar: { ord: string[]; kvillar: string[]; almennt?: boolean }[] = [
  { ord: ['maga', 'magi', 'kvidverk', 'kvidur', 'kvidarh', 'bumb', 'melting', 'ogledi', 'brjostsvid', 'naglad'], kvillar: ['melting', 'vindgang', 'uppthemb', 'lystarleys', 'nidurgang'] },
  { ord: ['uppthemb', 'vindgang', 'loft', 'prump'], kvillar: ['vindgang', 'uppthemb', 'melting'] },
  { ord: ['nidurgang', 'skita', 'lausmag'], kvillar: ['nidurgang'] },
  { ord: ['lyst', 'matarlyst'], kvillar: ['lystarleys'] },
  { ord: ['kvef', 'flens', 'inflúens', 'influens', 'nefrennsl', 'stifl'], kvillar: ['kvef', 'hiti', 'hosti', 'saerindi'] },
  { ord: ['hals', 'haeri', 'hasi'], kvillar: ['saerindi', 'hosti'] },
  { ord: ['hosta', 'hosti', 'hostar', 'slim'], kvillar: ['hosti'] },
  { ord: ['hiti', 'hita', 'sotthit'], kvillar: ['hiti'] },
  { ord: ['svefn', 'sof', 'andvak', 'sef'], kvillar: ['svefnleys', 'taugaspenn'] },
  { ord: ['kvidi', 'stress', 'streit', 'oroi', 'oro', 'taugar', 'spenn'], kvillar: ['taugaspenn', 'threyt'] },
  { ord: ['threyt', 'orkuleys', 'slen', 'magnleys', 'throttleys'], kvillar: ['threyt'] },
  { ord: ['lid', 'gigt', 'stird', 'bak', 'vodv'], kvillar: ['lidverk'] },
  { ord: ['haus', 'hofud', 'migren', 'migr'], kvillar: ['hofudverk'] },
  { ord: ['tid', 'blaeding', 'tidarverk', 'tidaverk', 'tur'], kvillar: ['tidaverk', 'blaeding'] },
  { ord: ['blodnas', 'blaed', 'blod'], kvillar: ['blaeding'] },
  { ord: ['sar', 'skram', 'skurd', 'skeina', 'bit', 'bruna'], kvillar: ['litil sar'] },
  { ord: ['blodru', 'thvag', 'pissa', 'nyru'], kvillar: ['thvag'] },
  { ord: ['munn', 'tannhold', 'tann', 'frunsa', 'munnang'], kvillar: ['munn', 'bolga i munni'] },
  { ord: ['aug', 'sjon'], kvillar: ['augu'] },
  { ord: ['skyrbjug', 'c vitamin', 'vitamin'], kvillar: ['skyrbjug'] },
  { ord: ['bolg', 'bjug', 'throt'], kvillar: ['bolga', 'saerindi', 'lidverk', 'munn'], almennt: true },
  { ord: ['verk', 'kramp', 'pina', 'sars'], kvillar: ['verk', 'kramp'], almennt: true },
  { ord: ['hud', 'exem', 'utbrot', 'klad'], kvillar: ['litil sar'] },
  { ord: ['tannpin', 'tannverk'], kvillar: ['munn', 'bolga i munni'] },
]

/** Orð sem segja lítið ein og sér; þau eru felld burt ef önnur orð eru í leitinni. */
const fylliord = new Set(['i', 'a', 'vid', 'og', 'med', 'fyrir', 'gegn', 'eg', 'mer', 'mig', 'er', 'get', 'ekki', 'naed', 'hef', 'hafa', 'med', 'af', 'um', 'sem', 'jurt', 'jurtir', 'te', 'verkur', 'verkir', 'verk', 'verki', 'illt', 'slaemur', 'slaem', 'mikill'])

/** Leitarorð (úr leitartexti()) án fylliorða, nema þau séu ein. */
export function leitarord(ord: string[]): string[] {
  const efni = ord.filter((o) => !fylliord.has(o))
  return efni.length ? efni : ord
}

/** Byrjanir í heiti kvilla sem orðið á líka að finna, auk orðsins sjálfs. */
export function samheiti(ord: string): string[] {
  const ut = new Set<string>()
  for (const h of hopar) {
    const passar = (k: string) =>
      ord.startsWith(k) || (!h.almennt && ((k.length >= 4 && ord.includes(k)) || (ord.length >= 4 && k.startsWith(ord))))
    if (h.ord.some(passar)) h.kvillar.forEach((k) => ut.add(k))
  }
  ut.delete(ord)
  return [...ut]
}
