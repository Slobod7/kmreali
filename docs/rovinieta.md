# Rovinieta 2027 — dosar de cercetare

Cercetare făcută pe 21 decembrie 2026 pentru articolul **Rovinieta 2027: cât costă după norma Euro, cum o verifici și ce amendă riști** (`/ghiduri/rovinieta/`).

Acesta e un dosar de lucru, nu articolul. Punctul de plecare a fost răspunsul Codex la T-022 (`~/Documents/HQ/tasks/T-022-rovinieta-and-rca.md`, cu verdictul lui Claude la final). Tot ce e mai jos a fost verificat din nou la sursă. legislatie.just.ro nu s-a deschis pe 21 decembrie (nici din script, nici din browser), așa că textele legii și ale ordinului au fost citite din PDF-urile publicate de CNAIR pe portalul etoll.ro.

## 1. De ce articolul

Ahrefs, Google România, 28 noiembrie 2026 (export în `docs/ahrefs-rezultate-2026-11-28.tsv`):

| Cuvânt cheie | Volum lunar | KD | Notă |
| --- | --- | --- | --- |
| verificare rovinieta | 81.000 | 14 | parent topic |
| rovinieta pret | 5.300 | 8 | |
| verificare rovinieta numar inmatriculare | 800 | 3 | parent topic „verificare rovinieta” |

Căutarea cea mare e verificarea. Articolul răspunde la preț, dar o secțiune întreagă e despre verificare, cu formularul oficial explicat câmp cu câmp. Nu am date Ahrefs pentru „amenda rovinieta” sau „rovinieta 2027”; le căutăm în următoarea lună plătită.

## 2. Sursele principale

| Sursă | Ce am luat |
| --- | --- |
| [Legea 226/2023, formă consolidată la 30 septembrie 2026](https://portal.etoll.ro/documents/d/guest/legea-nr-226-2023-privind-aplicarea-unor-tarife-rutiere-pe-reteaua-de-drumuri-nationale-din-romania) (PDF pe etoll.ro; include L 275/2024, OG 14/2025, L 103/2026, L 170/2026) | art. 5 (rețea, perioade, plata a doua zi, cumpărare cu 30 de zile înainte), art. 6 (valabilitate, Euro 0 implicit), art. 10 (vânzare, număr nou, radiere), art. 12 (TollRo doar peste 3,5 t), art. 18 (amenda), art. 29 (start 1 octombrie 2026, vehiculele istorice nu mai sunt scutite) |
| [Ordinul MTI 888/2026](https://portal.etoll.ro/documents/d/guest/omti-nr-888-2026-pentru-aprobarea-categoriilor-de-vehicule-si-a-nivelului-rovinietei) (PDF pe etoll.ro; MO 818 din 25 septembrie 2026) | tabelul de prețuri pe categorii și norme Euro, definiția perioadelor, indexarea anuală din 1 ianuarie |
| [CNAIR, întrebări frecvente](https://portal.etoll.ro/web/guest/%C3%AEntreb%C4%83ri-frecvente) | aceleași articole din lege, citate de CNAIR |
| [CNAIR, moduri de plată](https://portal.etoll.ro/web/guest/w/moduri-de-plata-2) (6 martie 2026) | card online, SMS doar pentru numere românești și perioade scurte, numerar și card la ghișeu |
| [CNAIR, verificare rovinietă](https://portal.etoll.ro/web/guest/verificare-rovinieta) (citit în browser, 21 decembrie) | câmpurile formularului: număr, serie șasiu (VIN), certificat de înmatriculare, cod de securitate, perioadă |
| [CNAIR prin AGERPRES, 30 septembrie 2026](https://agerpres.ro/2026/09/30/cnair-rovinieta-si-tariful-tollro-se-achita-doar-prin-noul-sistem-de-tarifare-rutieral-electronica-de--1598571) | canalele oficiale din 1 octombrie 2026 (etoll.ro, aplicația TollRo, ghișee CNAIR și puncte de frontieră, distribuitori autorizați, SMS); viramentele bancare nu valorează ca rovinietă |
| [trans.info, 21 octombrie 2026](https://trans.info/ro/podul-giurgiu-ruse-taxa-nu-revine-trafic-alternativ-29-octombrie-509776) | taxa de pod a dispărut din 1 octombrie 2026 la Fetești–Cernavodă, Giurgeni–Vadu Oii și Giurgiu–Ruse (spre Bulgaria); pe sensul Ruse–Giurgiu, partea bulgară încă încasează |
| [Digi24](https://www.digi24.ro/digieconomic/consumer/taxele-de-pod-de-pe-dunare-dispar-de-la-1-octombrie-romania-trece-la-noul-sistem-de-taxare-rutiera-119831) | anunțul ministerului despre podurile de pe Dunăre |

## 3. Prețuri (Ordinul 888/2026, anexa)

**Ordinea coloanelor a fost verificată pe imaginea paginii 2 a PDF-ului**, pentru că textul extras le amestecă: Vehicule electrice | Euro VI | Euro V–IV | Euro III–0. Răspunsul Codex și câteva articole de presă dau „20/22/26/29” fără să spună că 20 e coloana pentru electrice.

Categoria A, autoturism cu cel mult 9 locuri (lei, cu TVA):

| Perioada | Electrice | Euro 6 | Euro 4–5 | Euro 0–3 |
| --- | --- | --- | --- | --- |
| 1 zi | 20 | 22 | 26 | 29 |
| 10 zile | 27 | 30 | 35 | 39 |
| 30 de zile | 43 | 48 | 55 | 62 |
| 60 de zile | 68 | 76 | 87 | 99 |
| 12 luni | 228 | 254 | 292 | 330 |

Categoria B, marfă până la 3,5 t (aceeași ordine): 1 zi 46/52/59/67; 10 zile 62/69/79/90; 30 de zile 98/110/126/142; 60 de zile 156/173/199/225; 12 luni 521/579/665/752.

Note din ordin:

- „Vehicul electric” e cel cu sursa de energie electrică trecută la rubrica P.3 din certificatul de înmatriculare. Hibridele nu sunt în coloana asta: plătesc după norma Euro.
- Fără date despre norma Euro, mașina e încadrată la Euro 0.
- Prețurile se indexează anual cu IPC (octombrie anul trecut – septembrie anul curent), se rotunjesc în jos la leu și se aplică din 1 ianuarie (art. 2–3).

**2027:** pe 21 decembrie, CNAIR nu publicase încă prețurile indexate. Mai multe site-uri publică estimări (de exemplu în jur de 270 de lei pe an pentru Euro 6), dar nu le folosim. Articolul dă tabelul din octombrie 2026 și spune că prețurile cresc din 1 ianuarie. **De refăcut în ianuarie** cu tabelul oficial.

Rubrica V.9 din certificatul de înmatriculare e norma de poluare (Directiva 1999/37/CE, anexa I, câmpul V.9, „categoria de mediu”). Nu am o poză a unui talon românesc care să o arate: vezi lista de poze de la Bogdan, mai jos.

## 4. Reguli (Legea 226/2023)

- **Unde:** pe drumurile naționale, inclusiv autostrăzile, mai puțin porțiunile din interiorul municipiilor, între indicatoarele de intrare și ieșire (art. 5 alin. 1).
- **Perioade:** o zi, 10 zile, 30 de zile, 60 de zile, 12 luni (art. 5 alin. 2). Cea de o zi e ziua calendaristică; cea de 12 luni ține până în ziua dinaintea aceleiași date de anul viitor (ordin, nota 1).
- **De la ce oră:** de la 00:00 a primei zile; dacă o iei pentru ziua de azi, de la ora plății. Expiră la 24:00 în ultima zi (art. 6 alin. 4–5).
- **Plata a doua zi:** mașinile cu număr românesc pot plăti rovinieta pentru ziua în curs până la ora 24 a zilei următoare (art. 5 alin. 2¹). Formularea e „pentru ziua în curs”; nu scriem că se aplică și perioadelor mai lungi.
- **Cumpărare înainte:** cu cel mult 30 de zile (art. 5 alin. 3).
- **Vânzare:** rovinieta rămâne a mașinii. La un număr nou, rămâne valabilă. La înmatricularea în altă țară, doar dacă anunți CNAIR în scris. La radiere, ceri în scris banii pe perioada nefolosită (art. 10).
- **Vehicule istorice:** scutirea lor a încetat (art. 29 alin. 3).
- **TollRo:** taxa pe kilometru e doar pentru vehiculele de marfă de peste 3,5 t (art. 12 alin. 1). Pentru autoturisme rămâne rovinieta.

## 5. Amenda (art. 18)

- Circulatul fără rovinietă valabilă e contravenție continuă.
- Amenda: între dublul și de patru ori rovinieta pe 12 luni (alin. 2), indexată anual (alin. 3).
- Calculul nostru, la tarifele din octombrie 2026, pentru categoria A: electric 456–912 lei; Euro 6 508–1.016; Euro 4–5 584–1.168; Euro 0–3 660–1.320. Legea spune „rovinieta pentru 12 luni”, fără să precizeze norma. Am presupus rovinieta mașinii respective; e cea mai firească lectură, dar nu am găsit o confirmare oficială.
- Camerele CNAIR o constată automat. Procesul-verbal se comunică în cel mult 2 luni; până atunci nu se poate face alt proces-verbal pentru aceeași mașină. Sancțiunea se prescrie în 4 luni de la faptă (alin. 7, 11, 12).
- **Plata a jumătate din minim în 15 zile:** nu o scriem. O modificare din 2026 a OG 2/2001 schimbă baza de calcul, iar presa se contrazice dacă se aplică rovinietei ([informat.ro](https://informat.ro/actualitate/modificari-in-legea-privind-plata-amenzilor-reducerea-se-va-calcula-diferit-109835), [Observator](https://observatornews.ro/auto/schimbare-radicala-la-amenzi-persoanele-sanctionate-nu-mai-pot-plati-jumatate-din-suma-minima-647645.html)). Articolul spune doar să citești procesul-verbal. De verificat când se deschide legislatie.just.ro.

## 6. Ce nu e confirmat

- Prețurile din 2027 (vezi mai sus).
- Taxele unor revânzători (Codex a găsit 30,48 lei pe erovinieta.net). Nu le dăm.
- erovinieta.ro, site-ul vechi, încă răspunde, dar pe 21 decembrie afișa doar „CNADNR”. Nu îl mai trimitem acolo.

## 7. Poze care pot fi adăugate oricând, de la Bogdan

- un certificat de înmatriculare cu rubricile V.9 și P.3 vizibile și restul acoperit („Ce normă Euro are mașina ta”);
- confirmarea unei roviniete cumpărate pe etoll.ro sau din aplicația TollRo, cu numărul acoperit („De unde o cumperi”);
- rezultatul unei verificări pe etoll.ro, cu numărul și VIN-ul acoperite („Cum verifici rovinieta”).

## Actualizare, 28 decembrie 2026: prețurile din proiect pentru 2027

- Proiect de ordin al Ministerului Transporturilor, publicat pe 23 decembrie 2026, în consultare până pe 29 decembrie: [Alba24](https://alba24.ro/cat-costa-rovinieta-in-2027-noile-tarife-propuse-de-ministerul-transporturilor-in-functie-de-norma-de-poluare-ce-se-schimba-1174532.html) (tabelul întreg), [Economedia](https://economedia.ro/rovinieta-pentru-masinile-euro-vii-ar-urma-sa-fie-la-fel-ca-la-euro-vi-dar-mai-mare-decat-la-electrice-proiectul-propus-de-ministerul-transporturilor.html) (datele și Euro 7). Pagina ministerului (mt.ro) nu a răspuns.
- Indicele e 106,08%. Toate cele 20 de prețuri pentru autoturisme ies din tabelul din octombrie × 1,0608, fără fracțiunile de leu.
- **De făcut când apare ordinul final în Monitorul Oficial:** tabelul din proiect devine tabelul principal, iar exemplele de amendă, „Pe scurt” și întrebările frecvente se refac.
- **Reverificat pe 29 decembrie 2026, noaptea:** ordinul final nu e publicat. Pagina „Acte normative” de pe etoll.ro are doar Ordinul 888/2026, iar presa vorbește tot despre proiect (Adevărul, Antena 3, Financiarul, Wall-Street). Tabelul din Alba24 se potrivește cu calculul nostru, la toate cele 20 de prețuri.

## Actualizare, 1 ianuarie 2027: ordinul final

- **Ordinul MTI 1.369 din 30 decembrie 2026**, publicat în Monitorul Oficial, Partea I, nr. 1076 din 31 decembrie 2026, modifică anexa Ordinului 888/2026. Titlul și numărul: [Ghidul Legal](https://ghidullegal.ro/post/ce-acte-normative-au-fost-publicate-azi-31-decembrie-2026/). Numărul 1076 apare și în calendarul e-Monitor la 31 decembrie.
- **Prețurile pentru autoturisme:** toate cele 20 sunt în [Obiectiv](https://obiectiv-online.ro/rovinieta-2027-noile-tarife-1-ianuarie-norma-euro/) (1 ianuarie 2027) și sunt identice cu proiectul din 23 decembrie și cu tabelul din octombrie × 1,0608, fără fracțiunile de leu. [DC Business](https://www.dcbusiness.ro/rovinieta-s-a-scumpit-pentru-masinile-poluante-cat-platesc-soferii-de-la-1-ianuarie-2027_704430.html) confirmă 27 și 37 de lei (Euro 5, o zi și 10 zile) și 350 pe an (Euro 0–3).
- **Categoria B, Euro 6–7:** 614 lei pe an, din DC Business. 55 de lei pe o zi și 73 pe 10 zile sunt din tabelul proiectului (Alba24) și ies la fel din calcul; nu le-am găsit separat în articolele despre ordinul final.
- **Amenda:** aceeași regulă (de două până la patru ori rovinieta pe 12 luni), recalculată: electric 482–964; Euro 6–7 538–1.076; Euro 4–5 618–1.236; Euro 0–3 700–1.400.
- **Necitit la sursă:** PDF-ul din Monitorul Oficial se deschide doar din calendarul e-Monitor (31 decembrie → Partea I → 1076, pagina 12). Pe etoll.ro, „Acte normative” avea tot numai Ordinul 888/2026. De schimbat linkurile din presă cu cel oficial când CNAIR publică ordinul.
