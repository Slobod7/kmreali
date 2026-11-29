# Martori bord Dacia — dosar de cercetare

Cercetare făcută pe 29 noiembrie 2026 pentru ghidul **Martori bord Dacia – Logan, Sandero și Duster** (`/ghiduri/martori-bord-dacia/`) și pentru cele patru cataloage Dacia noi din căutător.

Acesta e un dosar de lucru, nu articolul.

## 1. De ce

Din `docs/cercetare-cuvinte-cheie-2026-11.md` (Ahrefs, Google România, 28 noiembrie 2026): martori bord logan 700, martori bord duster 250, martori bord dacia duster 200, martori bord dacia logan 200, semnificatie martori bord logan 200, martori bord logan 2 150, martori bord sandero 150, martori logan 150, martori bord dacia 80, martori bord logan 3 70. În total, circa 2.000 de căutări pe lună, fără sezon. În Search Console, „martori logan” ajungea pe `/martori-bord/`, care nu avea Logan.

## 2. Manualele

Toate sunt manuale oficiale Dacia în limba română, pe serverul Dacia (`cdn.group.renault.com/dac/ro/user-manuals/`). Pagina [dacia.ro/manuale-utilizator.html](https://www.dacia.ro/manuale-utilizator.html) leagă la „Manual utilizare Logan”, „Logan MCV” și „Noul Sandero” manualul XJI, la „Manual utilizare Dacia Duster” manualul NU 1271-6, iar pentru noul Duster fișierul `ManualUtilizareDuster.pdf`. Manualul Logan II nu mai e legat de acolo, dar e pe același server.

Numerele de pagină sunt cele din vizualizatorul PDF (`pageNumbering: "pdf"`, offset 0), ca la Sandero III.

| Catalog | Document | Pe copertă | Martori | Pagini citite | SHA-256 |
| --- | --- | --- | --- | --- | --- |
| `dacia-logan-3-ro` | [NU 1386-7, 03/2023, 999103155S](https://cdn.group.renault.com/dac/ro/user-manuals/Dacia_XJI_NU_1386-7_aplicare_din_03-2023_Romana_999103155S-20.pdf%282%29.pdf.asset.pdf/1686908358314.pdf) (427 p.) | Sandero, Sandero Stepway, Logan, Jogger | 103–108 | 48, 103–108, 134–135, 196–202 | `27fd06a5defa60c245647d618e495ff59282874477e55800be765506f275780e` |
| `dacia-logan-2-ro` | [NU 1232-9, 07/2020, 999109934S](https://cdn.group.renault.com/dac/ro/user-manuals/logan-manual-utilizare.pdf) (296 p.) | Sandero, Logan, Logan MCV | 65–68 | 65–68, 115–118, 124–125 | `4dc870716c77b6c02cd08ae15d95be932e6c1cca89a763dd56c97deba5eb9eac` |
| `dacia-duster-2-ro` | [NU 1271-6, 12/2019, 999104689S](https://cdn.group.renault.com/dac/ro/user-manuals/duster-manual-utilizator-v6.pdf) (304 p.) | Dacia Duster | 65–70 | 65–70, 84, 129–132, 141–142 | `2b534d90dd5e83063f6cc16ca14b97474023787b4f4027cd12af8073de0b2fd5` |
| `dacia-duster-3-ro` | [ManualUtilizareDuster.pdf](https://cdn.group.renault.com/dac/ro/user-manuals/ManualUtilizareDuster.pdf) (394 p., fără număr de ediție) | – | 118–123 | 4, 59–62, 118–125, 185–187, 197–199 | `1088aba4046f8edb92bc7b28eb09f3ba6852893d54ed8c9524163bda96d16c4b` |

Comparate, fără catalog propriu:

- **Duster II, NU 1271-12, 09/2023** ([fișierul](https://cdn.group.renault.com/dac/ro/user-manuals/ManualUtilizare_Dacia_Duster_August.pdf.asset.pdf/388d37a1c5.pdf), SHA-256 `140c059951c424caffcff5a2009dd16005f3e73db99524fa6b9b45eb03cab39a`): paginile 76–81 spun același lucru la martorii din catalog. Diferențe: adaugă martorul „apasă frâna” și filtrul de particule și la diesel; textul ABS e reformulat, cu același sens.
- **`manual-utilizare-noul-logan.pdf`**: e identic, byte cu byte, cu `manual-utilizare-noul-sandero.pdf` (SHA-256 `57ad14fc59c2b33b2ba8109c43d6a84e3f978e8aa86a4a556001698e6209d95c`), manualul din 2021 folosit deja la `dacia-sandero-3-ro`. Pentru Logan III am folosit ediția mai nouă, 03/2023, cea legată pe dacia.ro.

**Duster III:** fișierul nu are număr de ediție, dată sau numele modelului în text. Că e Duster III reiese din pagina dacia.ro (legat la noul Duster, lângă imaginea `noul-duster-manual-page.jpg`), din desenul de la p. 4 (Duster III, cu sigla nouă) și din conținut: hibrid, GPL și 4x4 în același manual.

PDF-urile nu sunt în repository.

## 3. Cum am ales culorile

Manualele noi tipăresc simbolurile alb-negru (Logan II are și culori în text). Un martor are culoare în căutător doar dacă:

- **manualul o spune:** STOP roșu, cheia portocalie, termometrul albastru sau roșu, rezerva portocalie, multifuncționalul roșu sau portocaliu (Logan II);
- **sau Regulamentul ONU nr. 121 o fixează:** frâna (prin R13-H), presiunea uleiului, încărcarea, centura (roșu); motorul, ABS, ESC, presiunea în anvelope, preîncălzirea (galben). Vezi `docs/semnificatie-martori-bord.md`, secțiunea 3.

Lăsate afară din căutător, din acest motiv sau pentru că manualul trimite doar la alt capitol: airbagul (R121: „galben și/sau roșu”), servodirecția, frâna de parcare (Logan III, Duster III), filtrul de particule, AdBlue, apa în motorină (Logan II), GPL, martorii sistemului hibrid și ai modurilor 4WD. Articolul le descrie fără culoare.

## 4. Simboluri noi

Desenate pentru căutător, în `src/content/articole/martori-bord-skoda/`:

- `martor-cheie-alerta.svg`: cheia fixă într-un oval, portocaliu (martorul © din manuale). Verificat vizual pe p. 104 (Logan III) și p. 122 (Duster III).
- `martor-multifunctional-rosu.svg`, `martor-multifunctional-galben.svg`: dreptunghi cu o linie în zigzag (martorul Ò din manualul Logan II, p. 66).

## 5. Ce spun manualele (pe scurt)

- **STOP și cheia:** la toate, cu excepția Logan II. STOP = oprire obligatorie, motorul oprit și nepornit. Cheia = service cât mai curând, conducând cu grijă. Amândoi se aprind la contact și se sting la pornire.
- **Bord fără niciun semnal la contact:** defect al bordului, oprire imediată (toate patru).
- **Logan II:** martorul multifuncțional, roșu sau portocaliu, în locul lui STOP și al cheii. Frâna de mână și circuitul de frânare au același martor; p. 66 spune că se aprinde „în albastru” la contact, probabil o greșeală de traducere, pe care n-am preluat-o.
- **Temperatura roșie:** ralanti 1–2 minute, apoi oprire dacă nu scade (toate patru).
- **Motorul care clipește:** reduci turația până se oprește clipirea (toate patru).
- **ESC:** clipire = intervenție; aprins cu cheia și „Verifică ESC” = defect (Logan III, Duster II, Duster III); aprins continuu = defect (Logan II). Duster II: ESC repornește singur peste ~50 km/h (AUTO, 2WD) sau ~60 km/h (4WD Lock); Duster III: ~50 km/h.
- **Rezerva:** ~50 km (toate); Duster III: „cel puțin 8 litri”.
- **Presiunea în anvelope:** Logan II (sistemul A) și Duster II: sistem indirect, resetare „SEt tP” / „=0=”. Logan III: senzori în valve, mesajele „Ajustează presiune pneuri”, „Pană” (cu STOP), „Verifică senzori presiune pneuri” (cu cheia), p. 200. Duster III: avertizor indirect, resetare din fila „Vehicul”.
- **Duster III Hybrid:** alerta sistemului electrotehnic cu STOP: oprești și iei contactul. Cu „PĂRĂSIȚI VEHICULUL ÎN SIGURANȚĂ”: risc de incendiu, toți ies și stau departe (p. 119–120). La Jogger Hybrid (manualul XJI, p. 108): oprești fără să iei contactul.
- **Servodirecția după baterie:** Logan III (p. 135) și Duster III (p. 124–125): resetare cu volanul la capăt stânga–dreapta; mesajul e „Verificați servodirecția” (Logan III), respectiv „Rotiți volanul complet la dreapta și la stânga” (Duster III). Duster II (p. 84): „punctul median”, aceeași mișcare. Logan II: necitit.
- **Avertizarea peste 120 km/h:** martor și semnal sonor (toate patru).

## 6. Ani de fabricație

Din cunoștințe generale, nu din manuale: Logan II și Sandero II 2012–2020; Logan III și Sandero III din 2020; Duster II 2018–2024; Duster III din 2024. Articolul îi dă ca orientare.

## 7. Imagini

- Coperta: `node scripts/coperte.mjs martori-bord-dacia`.
- Fără fotografie: căutarea automată pe Wikimedia Commons n-a răspuns. O fotografie a unui bord Dacia cu STOP sau cheia aprinse ar ajuta (vezi comentariul din articol).

## 8. De făcut

- **Sandero II în căutător:** manualul Logan II e și al lui Sandero II, dar căutătorul îl arată doar sub „Logan”. Un Sandero II ar avea nevoie de o configurație proprie (sau de un alias în `src/data/martori/index.ts`).
- **Duster I și Logan I:** pe user-manual.dacia.com există `Duster_Ph2_-_1079-10_ROM.pdf` (Duster I facelift), necitit. Pentru Logan I n-am găsit un manual oficial online.
- **Logan II sistemul B de presiune** (fără eticheta de pe cantul ușii): necitit.
- Când se adaugă un catalog, refă numărătoarea din `docs/semnificatie-martori-bord.md` (făcută pe 29.11.2026: 28 de manuale, 22 de mărci).
