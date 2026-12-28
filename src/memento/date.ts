// The three documents covered by /memento-rca-itp-rovinieta/: copy, official verification links and event text.

export type DocId = 'rca' | 'itp' | 'rovinieta';

export interface DocLink {
  label: string;
  url: string;
}

export interface DocSpec {
  id: DocId;
  /** Short name shown on cards and in the Page 2 summary line. */
  name: string;
  /** Definite form used in calendar event titles and Google Calendar buttons. */
  eventName: string;
  /** Pronoun used in the today/tomorrow urgent message („el” / „ea”). */
  pronoun: 'el' | 'ea';
  help: string;
  link?: DocLink;
  eventDescription: string;
}

export const docIds: readonly DocId[] = ['rca', 'itp', 'rovinieta'];

export const eventFooter = 'După ce ai rezolvat, pune data nouă: https://kmreali.ro/memento-rca-itp-rovinieta/';

export const docs: Record<DocId, DocSpec> = {
  rca: {
    id: 'rca',
    name: 'RCA',
    eventName: 'RCA',
    pronoun: 'el',
    help: 'Scrie pe poliță.',
    link: {
      label: 'Verifică în baza de date AIDA dacă polița e valabilă',
      url: 'https://www.aida.info.ro/polite-rca',
    },
    eventDescription: 'Compară ofertele mai multor asigurători. Prețul de referință pentru mașina ta: https://kmreali.ro/ghiduri/pret-rca/',
  },
  itp: {
    id: 'itp',
    name: 'ITP',
    eventName: 'ITP',
    pronoun: 'el',
    help: 'O afli din verificarea online a Registrului Auto Român.',
    // TODO: confirm https://prog.rarom.ro/rarpol/ loads, what fields it asks for, and whether it shows the ITP expiry date.
    // Timed out (ERR_CONNECTION_TIMED_OUT) on 28 Dec 2026; enable once verified:
    // link: {
    //   label: 'Verifică ITP-ul la RAR',
    //   url: 'https://prog.rarom.ro/rarpol/',
    // },
    eventDescription: 'Programează-te la o stație ITP.',
  },
  rovinieta: {
    id: 'rovinieta',
    name: 'Rovinietă',
    eventName: 'Rovinieta',
    pronoun: 'ea',
    help: 'O vezi pe etoll.ro, cu numărul mașinii, seria de șasiu și seria talonului.',
    link: {
      label: 'Verifică rovinieta',
      url: 'https://portal.etoll.ro/web/guest/verificare-rovinieta',
    },
    eventDescription: 'O poți plăti cu cel mult 30 de zile înainte de ziua în care începe. Prețuri și canale oficiale: https://kmreali.ro/ghiduri/rovinieta/',
  },
};

export const docList: readonly DocSpec[] = docIds.map((id) => docs[id]);

export const messages = {
  empty: 'Completează cel puțin o dată.',
  incomplete: 'Data nu e completă. Scrie ziua, luna și anul.',
  past: 'Data asta a trecut. Verifică anul.',
  tooFar: 'Verifică anul: data e peste mai mult de cinci ani.',
  soon: 'E aproape, așa că primești un singur memento, în ziua dinainte.',
  storageBlocked: 'Browserul nu permite salvarea datelor, iar pagina are nevoie de ea ca să pregătească mementourile.',
} as const;
