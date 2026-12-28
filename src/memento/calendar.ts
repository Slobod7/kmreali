// Pure logic for /memento-rca-itp-rovinieta/: saved state, reminder dates, .ics builder and Google Calendar URLs.
// No DOM here, so `node --test scripts/memento/check.test.mjs` can test it directly.

import { daysUntil } from '../drum-lung/stare.ts';
import { docIds, docs, eventFooter, messages, type DocId } from './date.ts';

export const storageKey = 'kmreali-memento-v1';
export const reminderOffsets = [14, 1] as const;
export type ReminderOffset = (typeof reminderOffsets)[number];

export interface MementoState {
  version: 1;
  /** Last valid day as YYYY-MM-DD, or ''. */
  dates: Record<DocId, string>;
}

export interface Reminder {
  docId: DocId;
  expiryDate: string;
  /** Reminder day as YYYY-MM-DD (at 10:00 local time, 15 minutes long). */
  date: string;
  offset: ReminderOffset;
  uid: string;
  title: string;
  description: string;
}

export type DocStatus = 'empty' | 'invalid' | 'past' | 'too_far' | 'today' | 'tomorrow' | 'soon' | 'ok';

export interface DocEvaluation {
  docId: DocId;
  expiryDate: string;
  status: DocStatus;
  days: number | null;
  reminders: Reminder[];
  message: string;
  /** Blocks submitting the form on Page 1. */
  error: boolean;
}

export interface Plan {
  documents: DocEvaluation[];
  reminders: Reminder[];
  filledCount: number;
  hasErrors: boolean;
}

const roMonths = [
  'ianuarie',
  'februarie',
  'martie',
  'aprilie',
  'mai',
  'iunie',
  'iulie',
  'august',
  'septembrie',
  'octombrie',
  'noiembrie',
  'decembrie',
] as const;

const utf8Encoder = new TextEncoder();

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const initial = (): MementoState => ({
  version: 1,
  dates: { rca: '', itp: '', rovinieta: '' },
});

/** Checks that a string is a real YYYY-MM-DD calendar date (rejects e.g. 2027-02-29). */
export function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const check = new Date(Date.UTC(year, month - 1, day));
  return check.getUTCFullYear() === year && check.getUTCMonth() === month - 1 && check.getUTCDate() === day;
}

/** Keeps only valid v1 dates; broken, older or unknown data starts fresh. */
export function clean(raw: unknown): MementoState {
  const state = initial();
  if (!isObject(raw) || raw.version !== 1 || !isObject(raw.dates)) return state;
  for (const id of docIds) {
    if (!Object.hasOwn(raw.dates, id)) continue;
    const value = raw.dates[id];
    if (typeof value === 'string' && isValidIsoDate(value)) {
      state.dates[id] = value;
    }
  }
  return state;
}

/** Adds or subtracts whole calendar days in UTC so DST changes never shift the date. */
export function shiftIsoDate(iso: string, deltaDays: number): string {
  const [year, month, day] = iso.split('-').map(Number);
  const shifted = new Date(Date.UTC(year, month - 1, day + deltaDays));
  const y = String(shifted.getUTCFullYear()).padStart(4, '0');
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const d = String(shifted.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** True when `iso` is strictly after today + 5 calendar years. */
export function isMoreThanFiveYearsAway(iso: string, today: Date): boolean {
  const [year, month, day] = iso.split('-').map(Number);
  const limitYear = today.getFullYear() + 5;
  const limitMonth = today.getMonth() + 1;
  const daysInLimitMonth = new Date(Date.UTC(limitYear, limitMonth, 0)).getUTCDate();
  const limitDay = Math.min(today.getDate(), daysInLimitMonth);
  return Date.UTC(year, month - 1, day) > Date.UTC(limitYear, limitMonth - 1, limitDay);
}

export function formatRoDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  return `${day} ${roMonths[month - 1]} ${year}`;
}

export function formatRoDayMonth(iso: string): string {
  const [, month, day] = iso.split('-').map(Number);
  return `${day} ${roMonths[month - 1]}`;
}

/** Formats the two reminder dates for display: „28 februarie” and „13 martie 2027” (with year on both if they cross New Year). */
export function formatReminderDateParts(dates: string[]): string[] {
  if (dates.length === 0) return [];
  if (dates.length === 1) return [formatRoDate(dates[0])];
  const [first, second] = dates;
  const sameYear = first.slice(0, 4) === second.slice(0, 4);
  return [sameYear ? formatRoDayMonth(first) : formatRoDate(first), formatRoDate(second)];
}

export function buildEventTitle(docId: DocId, expiryDate: string): string {
  return `${docs[docId].eventName} expiră pe ${formatRoDate(expiryDate)}`;
}

export function buildEventDescription(docId: DocId): string {
  return `${docs[docId].eventDescription}\n\n${eventFooter}`;
}

export function urgentMessage(docId: DocId, days: 0 | 1): string {
  const when = days === 0 ? 'Expiră azi.' : 'Expiră mâine.';
  return `${when} Ocupă-te de ${docs[docId].pronoun} acum.`;
}

/** Evaluates one document's expiry date against `today` and returns its status, message and future reminders. */
export function evaluateDocument(docId: DocId, expiryDate: string, today: Date): DocEvaluation {
  if (!expiryDate) {
    return { docId, expiryDate: '', status: 'empty', days: null, reminders: [], message: '', error: false };
  }
  if (!isValidIsoDate(expiryDate)) {
    return { docId, expiryDate, status: 'invalid', days: null, reminders: [], message: messages.past, error: true };
  }

  const days = daysUntil(expiryDate, today)!;
  if (days < 0) {
    return { docId, expiryDate, status: 'past', days, reminders: [], message: messages.past, error: true };
  }
  if (isMoreThanFiveYearsAway(expiryDate, today)) {
    return { docId, expiryDate, status: 'too_far', days, reminders: [], message: messages.tooFar, error: true };
  }
  if (days === 0) {
    return { docId, expiryDate, status: 'today', days, reminders: [], message: urgentMessage(docId, 0), error: false };
  }
  if (days === 1) {
    return { docId, expiryDate, status: 'tomorrow', days, reminders: [], message: urgentMessage(docId, 1), error: false };
  }

  const title = buildEventTitle(docId, expiryDate);
  const description = buildEventDescription(docId);
  const reminders: Reminder[] = [];
  for (const offset of reminderOffsets) {
    const date = shiftIsoDate(expiryDate, -offset);
    if (daysUntil(date, today)! > 0) {
      reminders.push({
        docId,
        expiryDate,
        date,
        offset,
        uid: `${docId}-${expiryDate}-${offset}@kmreali.ro`,
        title,
        description,
      });
    }
  }

  const soon = reminders.length === 1;
  return {
    docId,
    expiryDate,
    status: soon ? 'soon' : 'ok',
    days,
    reminders,
    message: soon ? messages.soon : '',
    error: false,
  };
}

/** Evaluates all three documents together. */
export function buildPlan(state: MementoState, today: Date): Plan {
  const documents = docIds.map((id) => evaluateDocument(id, state.dates[id], today));
  const reminders = documents.flatMap((doc) => doc.reminders);
  const filledCount = documents.filter((doc) => doc.status !== 'empty').length;
  const hasErrors = documents.some((doc) => doc.error);
  return { documents, reminders, filledCount, hasErrors };
}

/** Escapes special RFC 5545 TEXT characters: backslash, semicolon, comma and line breaks. */
export function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

/** Folds one iCalendar content line at 75 UTF-8 bytes without splitting multi-byte characters. */
export function foldIcsLine(line: string): string {
  if (utf8Encoder.encode(line).length <= 75) return line;
  const parts: string[] = [];
  let current = '';
  let currentBytes = 0;

  for (const char of line) {
    const charBytes = utf8Encoder.encode(char).length;
    if (currentBytes + charBytes > 75) {
      parts.push(current);
      current = ` ${char}`;
      currentBytes = 1 + charBytes;
    } else {
      current += char;
      currentBytes += charBytes;
    }
  }
  if (current) parts.push(current);
  return parts.join('\r\n');
}

function compactIso(iso: string): string {
  return iso.replace(/-/g, '');
}

function formatUtcStamp(now: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}` +
    `T${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}${pad(now.getUTCSeconds())}Z`
  );
}

/** Builds a single RFC 5545 .ics calendar file containing one VEVENT per reminder. */
export function buildIcs(reminders: Reminder[], now: Date = new Date()): string {
  const stamp = formatUtcStamp(now);
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//KM Reali//Memento Acte Auto//RO',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
  ];

  for (const reminder of reminders) {
    const day = compactIso(reminder.date);
    const summary = escapeIcsText(reminder.title);
    const description = escapeIcsText(reminder.description);
    lines.push(
      'BEGIN:VEVENT',
      `UID:${reminder.uid}`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${day}T100000`,
      `DTEND:${day}T101500`,
      `SUMMARY:${summary}`,
      `DESCRIPTION:${description}`,
      'TRANSP:TRANSPARENT',
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${summary}`,
      'TRIGGER:PT0S',
      'END:VALARM',
      'END:VEVENT',
    );
  }

  lines.push('END:VCALENDAR');
  return `${lines.map(foldIcsLine).join('\r\n')}\r\n`;
}

/** Builds a Google Calendar render URL for one document's reminders (with a 13-day repeat when two reminders apply). */
export function buildGoogleCalendarUrl(reminders: Reminder[]): string {
  if (reminders.length === 0) return '';
  const first = reminders[0];
  const day = compactIso(first.date);
  const params: [string, string][] = [
    ['action', 'TEMPLATE'],
    ['text', first.title],
    ['dates', `${day}T100000/${day}T101500`],
    ['ctz', 'Europe/Bucharest'],
  ];
  if (reminders.length > 1) {
    params.push(['recur', 'RRULE:FREQ=DAILY;INTERVAL=13;COUNT=2']);
  }
  params.push(['crm', 'AVAILABLE'], ['details', first.description]);
  const query = params.map(([key, value]) => `${key}=${encodeURIComponent(value)}`).join('&');
  return `https://calendar.google.com/calendar/render?${query}`;
}

export function isAndroid(userAgent: string): boolean {
  return /Android/i.test(userAgent);
}

export function isIOS(userAgent: string, maxTouchPoints = 0): boolean {
  return /iPhone|iPad|iPod/i.test(userAgent) || (/Macintosh/i.test(userAgent) && maxTouchPoints > 1);
}
