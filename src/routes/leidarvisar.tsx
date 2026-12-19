// Leiðarvísar fyrir leitarvélar og lesendur (SPEC.md 6j): /grasalaeknir um grasalækningar og
// tíma hjá Guðnýju Láru, /nytjajurtir þar sem nytjajurtirnar eru flokkaðar eftir notkun, og
// /eitradar-plontur um eitraðar plöntur og sveppi, og /fridadar-plontur um friðaðar plöntur. Allar síðurnar eru líka á ensku undir /en.

import { Hono } from "hono";
import type { AppEnv } from "../env";
import { enska, vefur } from "../i18n";
import { thyda } from "../lib/thydingar";
import { textiUrMd, VEFUR } from "../lib/seo";
import { saekjaTexta } from "../lib/vefur";
import { Md, MyndTag, Rammi } from "../views/vefur";
import { myndirEftirId } from "./public";
import {
  FRIDADAR_AEDPLONTUR,
  FRIDADAR_FLETTUR,
  FRIDADIR_MOSAR,
} from "../data/fridadar-plontur";

export const leidarvisar = new Hono<AppEnv>();

leidarvisar.get("/grasalaeknir", async (c) => {
  const T = vefur.grasalaeknir;
  const t = await saekjaTexta(c.env.DB);
  return c.html(
    <Rammi
      t={t}
      titill={T.titill}
      lysing={T.lysing}
      virk="boka"
      mynd="/myndir/gudny-lara.webp"
      gogn={[
        {
          "@type": "FAQPage",
          mainEntity: T.spurt.map((x) => ({
            "@type": "Question",
            name: x.s,
            acceptedAnswer: { "@type": "Answer", text: x.svar },
          })),
        },
        {
          "@type": "Person",
          name: "Guðný Lára Gunnarsdóttir",
          jobTitle: enska() ? "Herbalist" : "Grasalæknir",
          description: textiUrMd(T.inngangur, 300),
          image: `${VEFUR}/myndir/gudny-lara.webp`,
          url: `${VEFUR}${enska() ? "/en" : ""}/grasalaeknir`,
          knowsAbout: enska()
            ? ["Herbal medicine", "Icelandic medicinal plants", "Herbal tea"]
            : [
                "Grasalækningar",
                "Íslenskar lækningajurtir",
                "Jurtate",
                "Nytjajurtir",
              ],
          worksFor: {
            "@type": "Organization",
            name: "Armonia",
            url: "https://armonia.is",
          },
        },
      ]}
      deila
    >
      <section class="efnishaus">
        <div class="innri">
          <h1>{T.titill}</h1>
          <p class="inngangur">{T.inngangur}</p>
        </div>
      </section>
      <section class="flotur">
        <div class="innri">
          <Md texti={T.meginmal} />
          <p>
            <a class="takki" href="/boka">
              {T.boka}
            </a>
          </p>
          <div class="meginmal">
            <h2>{T.spurtTitill}</h2>
            {T.spurt.map((x) => (
              <>
                <h3>{x.s}</h3>
                <p>{x.svar}</p>
              </>
            ))}
          </div>
        </div>
      </section>
    </Rammi>,
  );
});

type Jurt = {
  id: number;
  slug: string;
  heiti: string;
  latneskt_heiti: string | null;
  forsidumynd_id: number | null;
};

type Flokkur = {
  lykill: string;
  titill: string;
  texti: string;
  slugs: readonly string[];
};

/** Sækir birtar tegundir flokkanna og forsíðumyndir þeirra, með enskum heitum á enska vefnum. */
async function tegundirFlokka(db: D1Database, flokkar: readonly Flokkur[]) {
  const allir = [...new Set(flokkar.flatMap((f) => [...f.slugs]))];
  const r = await db
    .prepare(
      `SELECT id, slug, heiti, latneskt_heiti, forsidumynd_id FROM tegundir WHERE stada = 'birt' AND slug IN (${allir.map(() => "?").join(",")})`,
    )
    .bind(...allir)
    .all<Jurt>();
  const eftirSlug = new Map(thyda(r.results).map((x) => [x.slug, x]));
  const myndir = await myndirEftirId(
    db,
    r.results.map((x) => x.forsidumynd_id),
  );
  return { eftirSlug, myndir };
}

/** Einn flokkur: fyrirsögn, texti og grind af tegundum með smámynd. Tómir flokkar birtast ekki. */
function Flokkasvaedi(props: {
  f: Flokkur;
  eftirSlug: Map<string, Jurt>;
  myndir: Awaited<ReturnType<typeof myndirEftirId>>;
}) {
  const { f, eftirSlug, myndir } = props;
  const jurtir = f.slugs
    .map((s) => eftirSlug.get(s))
    .filter((x): x is Jurt => !!x);
  if (jurtir.length === 0) return null;
  return (
    <section class="flotur nytjaflokkur" id={f.lykill}>
      <div class="innri">
        <h2>{f.titill}</h2>
        <Md texti={f.texti} />
        <ul class="nytjagrind">
          {jurtir.map((j) => (
            <li>
              <a href={`/jurtir/${j.slug}`}>
                <div class="smamynd">
                  <MyndTag mynd={myndir.get(j.forsidumynd_id ?? -1)} litil />
                </div>
                <span class="heiti">{j.heiti}</span>
                {j.latneskt_heiti && (
                  <span class="latina aukatexti smatt">{j.latneskt_heiti}</span>
                )}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

leidarvisar.get("/eitradar-plontur", async (c) => {
  const T = vefur.eitradar;
  const [t, { eftirSlug, myndir }] = await Promise.all([
    saekjaTexta(c.env.DB),
    tegundirFlokka(c.env.DB, T.flokkar),
  ]);
  return c.html(
    <Rammi
      t={t}
      titill={T.titill}
      lysing={T.lysing}
      virk="jurtir"
      gogn={[
        {
          "@type": "FAQPage",
          mainEntity: T.spurt.map((x) => ({
            "@type": "Question",
            name: x.s,
            acceptedAnswer: { "@type": "Answer", text: x.svar },
          })),
        },
      ]}
      deila
    >
      <section class="efnishaus">
        <div class="innri">
          <h1>{T.titill}</h1>
          <p class="inngangur">{T.inngangur}</p>
          <div class="varud" role="note">
            <h2 class="vidmot smatt">{T.neydTitill}</h2>
            <Md texti={T.neyd} />
          </div>
          <nav class="vidmot nytja-efnisyfirlit" aria-label={T.titill}>
            {T.flokkar.map((f) => (
              <a class="tengill" href={`#${f.lykill}`}>
                {f.titill}
              </a>
            ))}
            <a class="tengill" href="#spurt">
              {T.spurtTitill}
            </a>
          </nav>
        </div>
      </section>
      {T.flokkar.map((f) => (
        <Flokkasvaedi f={f} eftirSlug={eftirSlug} myndir={myndir} />
      ))}
      <section class="flotur" id="spurt">
        <div class="innri">
          <div class="meginmal">
            <h2>{T.spurtTitill}</h2>
            {T.spurt.map((x) => (
              <>
                <h3>{x.s}</h3>
                <p>{x.svar}</p>
              </>
            ))}
            <p class="aukatexti smatt">{T.fyrirvari}</p>
          </div>
        </div>
      </section>
    </Rammi>,
  );
});

leidarvisar.get("/fridadar-plontur", async (c) => {
  const T = vefur.fridadar;
  const en = enska();
  const iJurtabok: Flokkur = {
    lykill: "jurtabok",
    titill: T.aJurtalind,
    texti: T.aJurtalindTexti,
    slugs: FRIDADAR_AEDPLONTUR.flatMap((x) => (x.slug ? [x.slug] : [])),
  };
  const [t, { eftirSlug, myndir }] = await Promise.all([
    saekjaTexta(c.env.DB),
    tegundirFlokka(c.env.DB, [iJurtabok]),
  ]);
  return c.html(
    <Rammi
      t={t}
      titill={T.titill}
      lysing={T.lysing}
      virk="jurtir"
      gogn={[
        {
          "@type": "FAQPage",
          mainEntity: T.spurt.map((x) => ({
            "@type": "Question",
            name: x.s,
            acceptedAnswer: { "@type": "Answer", text: x.svar },
          })),
        },
      ]}
      deila
    >
      <section class="efnishaus">
        <div class="innri">
          <h1>{T.titill}</h1>
          <p class="inngangur">{T.inngangur}</p>
          <div class="varud" role="note">
            <h2 class="vidmot smatt">{T.hvadTitill}</h2>
            <Md texti={T.hvad} />
          </div>
          <nav class="vidmot nytja-efnisyfirlit" aria-label={T.titill}>
            <a class="tengill" href="#listi">
              {T.listiTitill}
            </a>
            <a class="tengill" href="#mosar">
              {T.mosarTitill}
            </a>
            <a class="tengill" href="#valisti">
              {T.valistiTitill}
            </a>
            <a class="tengill" href="#spurt">
              {T.spurtTitill}
            </a>
          </nav>
        </div>
      </section>
      <Flokkasvaedi f={iJurtabok} eftirSlug={eftirSlug} myndir={myndir} />
      <section class="flotur" id="listi">
        <div class="innri">
          <div class="meginmal">
            <h2>{T.listiTitill}</h2>
            <p>{T.listiTexti}</p>
          </div>
          <div class="tafla-rammi">
            <table class="fridunartafla vidmot">
              <thead>
                <tr>
                  <th scope="col">{T.dalkar.tegund}</th>
                  <th scope="col">{T.dalkar.algengi}</th>
                  <th scope="col">{T.dalkar.valisti}</th>
                  <th scope="col">{T.dalkar.vaxtarstadir}</th>
                </tr>
              </thead>
              <tbody>
                {FRIDADAR_AEDPLONTUR.map((x) => (
                  <tr>
                    <th scope="row">
                      {x.slug && eftirSlug.has(x.slug) ? (
                        <a class="tengill" href={`/jurtir/${x.slug}`}>
                          {x.heiti}
                        </a>
                      ) : (
                        x.heiti
                      )}
                      <br />
                      <i class="latina">{x.latina}</i>
                    </th>
                    <td>{T.algengi[x.algengi]}</td>
                    <td>
                      <abbr title={T.valisti[x.valisti]}>
                        {T.valistiStutt[x.valisti]}
                      </abbr>
                    </td>
                    <td>{en ? x.vaxtarstadir.en : x.vaxtarstadir.is}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
      <section class="flotur" id="mosar">
        <div class="innri">
          <div class="meginmal">
            <h2>{T.mosarTitill}</h2>
            <p>{T.mosar(FRIDADIR_MOSAR, FRIDADAR_FLETTUR)}</p>
            <h2 id="valisti">{T.valistiTitill}</h2>
            <p>{T.valistiTexti}</p>
            <dl class="valistaflokkar">
              {(Object.keys(T.valisti) as (keyof typeof T.valisti)[]).map(
                (k) => (
                  <>
                    <dt>{T.valistiStutt[k]}</dt>
                    <dd>{T.valisti[k]}</dd>
                  </>
                ),
              )}
            </dl>
          </div>
        </div>
      </section>
      <section class="flotur" id="spurt">
        <div class="innri">
          <div class="meginmal">
            <h2>{T.spurtTitill}</h2>
            {T.spurt.map((x) => (
              <>
                <h3>{x.s}</h3>
                <p>{x.svar}</p>
              </>
            ))}
            <h2>{T.heimildirTitill}</h2>
            <ul>
              {T.heimildir.map((h) => (
                <li>
                  <a class="tengill" href={h.slod}>
                    {h.texti}
                  </a>
                </li>
              ))}
            </ul>
            <p class="aukatexti smatt">{T.fyrirvari}</p>
          </div>
        </div>
      </section>
    </Rammi>,
  );
});

leidarvisar.get("/nytjajurtir", async (c) => {
  const T = vefur.nytjajurtir;
  const [t, { eftirSlug, myndir }] = await Promise.all([
    saekjaTexta(c.env.DB),
    tegundirFlokka(c.env.DB, T.flokkar),
  ]);
  return c.html(
    <Rammi t={t} titill={T.titill} lysing={T.lysing} virk="jurtir" deila>
      <section class="efnishaus">
        <div class="innri">
          <h1>{T.titill}</h1>
          <p class="inngangur">{T.inngangur}</p>
          <nav class="vidmot nytja-efnisyfirlit" aria-label={T.titill}>
            {T.flokkar.map((f) => (
              <a class="tengill" href={`#${f.lykill}`}>
                {f.titill}
              </a>
            ))}
          </nav>
        </div>
      </section>
      {T.flokkar.map((f) => (
        <Flokkasvaedi f={f} eftirSlug={eftirSlug} myndir={myndir} />
      ))}
    </Rammi>,
  );
});
