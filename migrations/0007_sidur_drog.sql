-- 0007_sidur_drog.sql: fyrstu drög að upplýsingasíðunum (SPEC.md, verk 15).
-- Töflunni `sidur` var bætt við í 0005. Síðurnar eru í drögum þar til grasakonan
-- hefur lesið þær yfir og birt í admin. Slóðirnar eru fastar því aðrir hlutar vefsins
-- vísa á þær: /s/tinsla, /s/sveppir-varud og /s/fyrirvari.

INSERT OR IGNORE INTO sidur (slug, titill, rod, stada, meginmal_md) VALUES
('tinsla', 'Að tína af virðingu', 1, 'drog',
'Jurtirnar vaxa ekki fyrir okkur einar. Þær eru fæða skordýra, fugla og beitardýra, og þær þurfa að sá sér og vaxa aftur næsta sumar. Þetta eru reglurnar sem ég fer eftir.

## Tíndu aðeins þar sem nóg er

- Tíndu aldrei af fyrstu plöntunni sem þú sérð. Gakktu áfram þar til þú kemur að breiðu.
- Taktu aldrei meira en þriðjung af hverri plöntu og aldrei meira en lítinn hluta af breiðunni.
- Láttu sjaldgæfar jurtir vera. Ef þú ert ekki viss hvort jurt sé algeng þar sem þú ert, láttu hana vera.
- Rífðu ekki upp með rótum nema það sé rótin sem þú ætlar að nota, og þá aðeins þar sem mikið er af jurtinni.

## Hvar má tína

- Á friðlýstum svæðum gilda sérstakar reglur. Kynntu þér þær áður en þú tínir.
- Á eignarlandi skaltu biðja landeiganda um leyfi.
- Forðastu vegkanta, tún sem hafa verið borin á og svæði þar sem hundar eru viðraðir.

## Hvernig

- Notaðu skæri eða hníf frekar en að slíta, svo plantan skaddist sem minnst.
- Tíndu á þurrum degi, í körfu eða taupoka, ekki í plastpoka þar sem jurtirnar svitna.
- Tíndu aðeins það sem þú ætlar að nota. Það sem þornar í skúffu gerir engum gagn.
- Vertu viss um hvaða jurt þú ert með. Ef þú ert ekki viss, ekki nota hana.'),

('sveppir-varud', 'Varúð við sveppatínslu', 2, 'drog',
'Sveppatínsla er skemmtileg, en hún er ekki eins og berjatínsla. Sumir eitraðir sveppir líkjast ætum sveppum, og eitrun getur verið alvarleg.

## Reglurnar

- **Borðaðu aldrei svepp nema þú sért alveg viss um hvaða tegund það er.** Ef minnsti vafi er, hentu honum.
- Lýsingar og myndir á netinu, líka hér á Jurtalind, duga ekki til að greina svepp. Lærðu af einhverjum sem þekkir sveppina, til dæmis í sveppagöngu.
- Byrjaðu á fáum, auðþekktum tegundum og lærðu að þekkja þær vel, líka þær eitruðu sem líkjast þeim.
- Haltu hverri tegund sér í körfunni. Eitraður sveppur innan um æta getur spillt öllu.
- Tíndu aðeins heila, ferska sveppi. Gamlir, maðksmognir eða skemmdir sveppir geta valdið veikindum þó tegundin sé æt.
- Flestir ætir sveppir eru aðeins ætir eldaðir. Borðaðu ekki sveppi hráa.
- Fólk þolir sveppi misvel. Smakkaðu lítið fyrst þegar þú prófar nýja tegund.

## Ef grunur er um eitrun

Hringdu í **Eitrunarmiðstöð Landspítala í síma 543 2222**, eða í **112** ef viðkomandi er mjög veikur. Geymdu afganga af sveppunum, eða mynd af þeim, svo hægt sé að greina tegundina.

Einkenni geta komið fram mörgum klukkustundum eftir máltíð, jafnvel daginn eftir. Bíddu ekki eftir að einkennin versni.'),

('fyrirvari', 'Fyrirvari', 3, 'drog',
'Á Jurtalind er sagt frá jurtum og því hvernig fólk hefur notað þær, í gömlum bókum og í hefð sem hefur gengið milli kynslóða. Þetta er fróðleikur um hefðir og menningu, ekki læknisráð.

- Ekkert hér kemur í stað þess að leita til læknis. Ef þú ert veik eða veikur skaltu tala við lækni.
- Jurtir geta haft áhrif á lyf og önnur efni. Ef þú tekur lyf, ert barnshafandi eða með barn á brjósti, eða ætlar að gefa börnum jurtir, skaltu spyrja lækni eða lyfjafræðing fyrst.
- Fólk getur haft ofnæmi fyrir jurtum eins og öðru. Prófaðu lítið fyrst.
- Það sem stendur í gömlu bókunum er birt eins og það var skrifað. Sumt af því vitum við nú að er rangt eða jafnvel hættulegt.
- Vertu alltaf viss um hvaða jurt þú ert með. Sjá líka [Að tína af virðingu](/s/tinsla) og [Varúð við sveppatínslu](/s/sveppir-varud).');
