// Friðaðar æðplöntur á Íslandi, úr viðauka I við auglýsingu nr. 1385/2021 um friðun æðplantna,
// mosa og fléttna (B-deild Stjórnartíðinda, 2. desember 2021). Síðan /fridadar-plontur (SPEC.md 6j).
// `slug` er tegundasíða í Jurtabókinni ef hún er til. Lýsing vaxtarstaða er á íslensku og ensku.

export type Algengi = 'mjogSjaldgaef' | 'sjaldgaef' | 'nokkudSjaldgaef' | 'likleguSjaldgaef' | 'takmorkud'
export type Valisti = 'IBH' | 'IH' | 'IYH' | 'INH' | 'UO'

export type FridudPlanta = {
  heiti: string
  latina: string
  algengi: Algengi
  valisti: Valisti
  vaxtarstadir: { is: string; en: string }
  slug?: string
}

const p = (heiti: string, latina: string, algengi: Algengi, valisti: Valisti, is: string, en: string, slug?: string): FridudPlanta => ({
  heiti,
  latina,
  algengi,
  valisti,
  vaxtarstadir: { is, en },
  slug,
})

export const FRIDADAR_AEDPLONTUR: FridudPlanta[] = [
  p('Lyngbúi', 'Ajuga pyramidalis', 'sjaldgaef', 'INH', 'Gras- og lynglautir, stundum undir klettum.', 'Grassy and heathy hollows, sometimes below cliffs.'),
  p('Ljósalyng', 'Andromeda polifolia', 'sjaldgaef', 'INH', 'Rakir móar og súrar mýrarþúfur, Austurland.', 'Damp heath and acid bog hummocks, East Iceland.'),
  p('Ginhafri', 'Arrhenatherum elatius', 'mjogSjaldgaef', 'INH', 'Graslendi, Suðurland.', 'Grassland, South Iceland.'),
  p('Skeggburkni', 'Asplenium septentrionale', 'mjogSjaldgaef', 'IBH', 'Þurrar klettaskorur, Norðurland.', 'Dry rock crevices, North Iceland.'),
  p('Svartburkni', 'Asplenium trichomanes', 'mjogSjaldgaef', 'IH', 'Klettaskorur, Suður- og Suðausturland.', 'Rock crevices, South and Southeast Iceland.'),
  p('Klettaburkni', 'Asplenium viride', 'sjaldgaef', 'INH', 'Klettaskorur.', 'Rock crevices.'),
  p('Tunguskollakambur', 'Struthiopteris fallax', 'mjogSjaldgaef', 'IH', 'Vex við jarðhita.', 'Grows by geothermal heat.'),
  p('Keilutungljurt', 'Botrychium minganense', 'likleguSjaldgaef', 'UO', 'Sendinn jarðvegur eða frjóar grasbrekkur, allnokkrir staðir víða um land.', 'Sandy soil or fertile grassy slopes, quite a few sites around the country.'),
  p('Lækjabrúða', 'Callitriche brutia', 'sjaldgaef', 'UO', 'Tjarnir og lygnir lækir, Suðvesturland og Vestfirðir.', 'Ponds and slow streams, Southwest Iceland and the Westfjords.'),
  p('Hrísastör', 'Carex adelostoma', 'sjaldgaef', 'INH', 'Þéttgrónir hrísmóar og þýft, hálfdeigt mýrlendi, Norður- og Norðvesturland.', 'Dense dwarf-birch heath and hummocky, damp mire, North and Northwest Iceland.'),
  p('Vorstör', 'Carex caryophyllea', 'mjogSjaldgaef', 'IH', 'Grasbrekka, Suðvesturland.', 'A grassy slope, Southwest Iceland.'),
  p('Safastör', 'Carex diandra', 'takmorkud', 'IYH', 'Mýrar og flóar, Vestur-, Suður- og Suðausturland.', 'Mires and fens, West, South and Southeast Iceland.'),
  p('Trjónustör', 'Carex flava', 'sjaldgaef', 'IH', 'Mýrar með lækjasytrum, Norðurland.', 'Mires with seeping streams, North Iceland.'),
  p('Heiðastör', 'Carex heleonastes', 'sjaldgaef', 'INH', 'Mýrar og flóar.', 'Mires and fens.'),
  p('Gljástör', 'Carex pallescens', 'mjogSjaldgaef', 'IBH', 'Þurrar grasbrekkur, Suður- og Vesturland.', 'Dry grassy slopes, South and West Iceland.'),
  p('Hlíðaburkni', 'Cryptogramma crispa', 'mjogSjaldgaef', 'INH', 'Grýttar hlíðar, Vestfirðir.', 'Stony slopes, the Westfjords.'),
  p('Knjápuntur', 'Danthonia decumbens', 'mjogSjaldgaef', 'IH', 'Grasbrekkur.', 'Grassy slopes.'),
  p('Skógelfting', 'Equisetum sylvaticum', 'sjaldgaef', 'INH', 'Móar og kjarr, Vestfirðir og Austurland.', 'Heath and scrub, the Westfjords and East Iceland.'),
  p('Hveraaugnfró', 'Euphrasia calida', 'sjaldgaef', 'UO', 'Á nokkrum hverasvæðum á Suður- og Vesturlandi.', 'A few hot-spring areas in South and West Iceland.'),
  p('Mýramaðra', 'Galium palustre', 'mjogSjaldgaef', 'IBH', 'Blautar mýrar, Suðurland.', 'Wet mires, South Iceland.'),
  p('Sandlæðingur', 'Glaux maritima', 'sjaldgaef', 'INH', 'Sjávarfitjar, Vestur- og Norðurland.', 'Salt marshes, West and North Iceland.'),
  p('Flæðalófótur', 'Hippuris tetraphylla', 'sjaldgaef', 'INH', 'Sjóflæðatjarnir, Norðurland og Vestfirðir.', 'Tidal pools, North Iceland and the Westfjords.'),
  p('Mosaburkni', 'Hymenophyllum wilsonii', 'mjogSjaldgaef', 'IBH', 'Rakir klettaveggir, Suðurland.', 'Damp rock faces, South Iceland.'),
  p('Fitjasef', 'Juncus gerardii', 'mjogSjaldgaef', 'INH', 'Sjávarfitjar, Suðvestur- og Norðurland.', 'Salt marshes, Southwest and North Iceland.'),
  p('Stinnasef', 'Juncus squarrosus', 'sjaldgaef', 'INH', 'Hálfdeigja, Austurland og Vestfirðir.', 'Damp ground, East Iceland and the Westfjords.'),
  p('Munkahetta', 'Lychnis flos-cuculi', 'takmorkud', 'INH', 'Deiglendi og mýrar, Suðurland.', 'Damp ground and mires, South Iceland.'),
  p('Burstajafni', 'Lycopodium clavatum', 'mjogSjaldgaef', 'IBH', 'Lyngmóar, Austurland.', 'Heath, East Iceland.'),
  p('Naðurtunga', 'Ophioglossum azoricum', 'sjaldgaef', 'INH', 'Vex við jarðhita.', 'Grows by geothermal heat.'),
  p('Súrsmæra', 'Oxalis acetosella', 'sjaldgaef', 'INH', 'Lyngmóar og urðarjaðrar.', 'Heath and the edges of scree.', 'sursmaera'),
  p('Stefánssól', 'Papaver radicatum ssp. stefanssonii', 'sjaldgaef', 'INH', 'Hálfgrónir melar.', 'Sparsely vegetated gravel flats.'),
  p('Tjarnablaðka', 'Persicaria amphibia', 'mjogSjaldgaef', 'IH', 'Grunn stöðuvötn eða tjarnir.', 'Shallow lakes or ponds.'),
  p('Flóajurt', 'Persicaria maculosa', 'sjaldgaef', 'INH', 'Við jarðhita á Suður- og Suðvesturlandi.', 'By geothermal heat in South and Southwest Iceland.'),
  p('Blæösp', 'Populus tremula', 'sjaldgaef', 'INH', 'Móar og kjarrlendi, Norður- og Austurland.', 'Heath and scrubland, North and East Iceland.'),
  p('Maríulykill', 'Primula stricta', 'sjaldgaef', 'IH', 'Rök leirflög, Norðurland.', 'Damp clay patches, North Iceland.'),
  p('Glitrós', 'Rosa dumalis', 'mjogSjaldgaef', 'IBH', 'Kjarrlendi og gróðursælar hlíðar.', 'Scrubland and lush slopes.'),
  p('Þyrnirós', 'Rosa spinosissima', 'sjaldgaef', 'INH', 'Gras- og blómlendi, Austur-, Suður- og Vesturland og Vestfirðir.', 'Grassland and flowery meadows, East, South and West Iceland and the Westfjords.'),
  p('Lónajurt', 'Ruppia maritima', 'nokkudSjaldgaef', 'INH', 'Ísaltar tjarnir og sjávarlón á nokkrum stöðum víða um land.', 'Brackish ponds and lagoons at several sites around the country.'),
  p('Fjallkrækill', 'Sagina caespitosa', 'sjaldgaef', 'INH', 'Fjallamelar víða um land.', 'Mountain gravel flats around the country.'),
  p('Hreistursteinbrjótur', 'Micranthes foliolosa', 'sjaldgaef', 'INH', 'Lindaseytlur eða neðan bráðnandi skafla, mest ofan 900 m hæðar.', 'Spring seepages or below melting snow patches, mostly above 900 m.'),
  p('Blátoppa', 'Sesleria albicans', 'sjaldgaef', 'INH', 'Gras- og lyngmóar, Suðvestur- og Suðausturland.', 'Grassy heath, Southwest and Southeast Iceland.'),
  p('Flæðaskurfa', 'Spergularia salina', 'mjogSjaldgaef', 'INH', 'Sjávarfitjar og leirur, Vesturland.', 'Salt marshes and mudflats, West Iceland.'),
  p('Línarfi', 'Stellaria borealis', 'sjaldgaef', 'INH', 'Deigt kjarrlendi, allvíða.', 'Damp scrubland, in quite a few places.'),
  p('Vatnsögn', 'Crassula aquatica', 'mjogSjaldgaef', 'IBH', 'Volg og vot flög nærri jarðhita, Suðurland.', 'Warm, wet patches near geothermal heat, South Iceland.'),
  p('Rauðberjalyng', 'Vaccinium vitis-idaea', 'sjaldgaef', 'INH', 'Lyngmóar og birkiskógur, Austur-, Suðvestur- og Norðausturland.', 'Heath and birch woodland, East, Southwest and Northeast Iceland.', 'raudberjalyng'),
  p('Hagabrúða', 'Valeriana sambucifolia ssp. procurrens', 'sjaldgaef', 'UO', 'Deigt blóm- og kjarrlendi, Suðurland.', 'Damp meadows and scrub, South Iceland.'),
  p('Laugadepla', 'Veronica anagallis-aquatica', 'sjaldgaef', 'INH', 'Við jarðhita á Suður- og Vesturlandi.', 'By geothermal heat in South and West Iceland.'),
  p('Giljaflækja', 'Vicia sepium', 'sjaldgaef', 'INH', 'Blóm- og graslendi, Suðurland.', 'Flowery meadows and grassland, South Iceland.'),
]

/** Fjöldi friðaðra mosa og fléttna í viðaukum II og III við sömu auglýsingu. */
export const FRIDADIR_MOSAR = 45
export const FRIDADAR_FLETTUR = 62
