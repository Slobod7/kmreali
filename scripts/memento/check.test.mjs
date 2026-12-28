// Checks for /memento-rca-itp-rovinieta/: saved state, reminder dates, .ics formatting and Google Calendar links.
// Run with: node --test scripts/memento/check.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildGoogleCalendarUrl,
  buildIcs,
  buildPlan,
  clean,
  escapeIcsText,
  evaluateDocument,
  foldIcsLine,
  formatReminderDateParts,
  initial,
  isAndroid,
  isIOS,
  isValidIsoDate,
} from '../../src/memento/calendar.ts';
import { docIds, docList, docs, eventFooter, messages } from '../../src/memento/date.ts';

const encoder = new TextEncoder();

test('document specs have expected ids, https links and copy', () => {
  assert.deepEqual(docIds, ['rca', 'itp', 'rovinieta']);
  assert.equal(docList.length, 3);
  for (const doc of docList) {
    assert.ok(doc.name && doc.eventName && doc.help && doc.eventDescription);
    if (doc.link) {
      assert.match(doc.link.url, /^https:\/\//);
      assert.ok(doc.link.label.length > 0);
    }
  }
  assert.equal(docs.rca.pronoun, 'el');
  assert.equal(docs.itp.pronoun, 'el');
  assert.equal(docs.rovinieta.pronoun, 'ea');
});

test('reminder dates: 14 March 2027, crossing New Year and leap day 29 February 2028', () => {
  const today = new Date(2026, 11, 28, 12, 0);

  const march = evaluateDocument('rca', '2027-03-14', today);
  assert.equal(march.status, 'ok');
  assert.deepEqual(march.reminders.map((r) => r.date), ['2027-02-28', '2027-03-13']);
  assert.deepEqual(formatReminderDateParts(march.reminders.map((r) => r.date)), ['28 februarie', '13 martie 2027']);

  const newYear = evaluateDocument('itp', '2028-01-05', today);
  assert.equal(newYear.status, 'ok');
  assert.deepEqual(newYear.reminders.map((r) => r.date), ['2027-12-22', '2028-01-04']);
  assert.deepEqual(formatReminderDateParts(newYear.reminders.map((r) => r.date)), ['22 decembrie 2027', '4 ianuarie 2028']);

  const janFirst = evaluateDocument('rovinieta', '2028-01-01', today);
  assert.deepEqual(janFirst.reminders.map((r) => r.date), ['2027-12-18', '2027-12-31']);

  const leapFromMarch = evaluateDocument('rca', '2028-03-14', today);
  assert.deepEqual(leapFromMarch.reminders.map((r) => r.date), ['2028-02-29', '2028-03-13']);

  const leapDayExpiry = evaluateDocument('itp', '2028-02-29', today);
  assert.deepEqual(leapDayExpiry.reminders.map((r) => r.date), ['2028-02-15', '2028-02-28']);
});

test('boundaries: 0, 1, 2, 14 and 15 days left, past date and more than 5 years away', () => {
  const today = new Date(2026, 11, 28, 22, 30); // 2026-12-28

  const past = evaluateDocument('rca', '2026-12-27', today);
  assert.equal(past.status, 'past');
  assert.equal(past.error, true);
  assert.equal(past.reminders.length, 0);
  assert.equal(past.message, messages.past);

  const day0Rca = evaluateDocument('rca', '2026-12-28', today);
  assert.equal(day0Rca.status, 'today');
  assert.equal(day0Rca.error, false);
  assert.equal(day0Rca.reminders.length, 0);
  assert.equal(day0Rca.message, 'Expiră azi. Ocupă-te de el acum.');

  const day0Rov = evaluateDocument('rovinieta', '2026-12-28', today);
  assert.equal(day0Rov.message, 'Expiră azi. Ocupă-te de ea acum.');

  const day1Itp = evaluateDocument('itp', '2026-12-29', today);
  assert.equal(day1Itp.status, 'tomorrow');
  assert.equal(day1Itp.error, false);
  assert.equal(day1Itp.reminders.length, 0);
  assert.equal(day1Itp.message, 'Expiră mâine. Ocupă-te de el acum.');

  const day1Rov = evaluateDocument('rovinieta', '2026-12-29', today);
  assert.equal(day1Rov.message, 'Expiră mâine. Ocupă-te de ea acum.');

  const day2 = evaluateDocument('rca', '2026-12-30', today);
  assert.equal(day2.status, 'soon');
  assert.equal(day2.error, false);
  assert.deepEqual(day2.reminders.map((r) => r.date), ['2026-12-29']);
  assert.deepEqual(day2.reminders.map((r) => r.offset), [1]);
  assert.equal(day2.message, messages.soon);

  const day14 = evaluateDocument('rca', '2027-01-11', today);
  assert.equal(day14.status, 'soon');
  assert.deepEqual(day14.reminders.map((r) => r.date), ['2027-01-10']);
  assert.deepEqual(day14.reminders.map((r) => r.offset), [1]);
  assert.equal(day14.message, messages.soon);

  const day15 = evaluateDocument('rca', '2027-01-12', today);
  assert.equal(day15.status, 'ok');
  assert.deepEqual(day15.reminders.map((r) => r.date), ['2026-12-29', '2027-01-11']);
  assert.deepEqual(day15.reminders.map((r) => r.offset), [14, 1]);
  assert.equal(day15.message, '');

  const exactly5Years = evaluateDocument('rca', '2031-12-28', today);
  assert.equal(exactly5Years.status, 'ok');
  assert.equal(exactly5Years.error, false);

  const over5Years = evaluateDocument('rca', '2031-12-29', today);
  assert.equal(over5Years.status, 'too_far');
  assert.equal(over5Years.error, true);
  assert.equal(over5Years.reminders.length, 0);
  assert.equal(over5Years.message, messages.tooFar);
});

test('.ics output: CRLF, <= 75 bytes per line, diacritics intact, escaped commas, stable unique UIDs and one VEVENT per reminder', () => {
  const today = new Date(2026, 11, 28, 10, 0);
  const plan = buildPlan({
    version: 1,
    dates: {
      rca: '2027-03-14',
      itp: '2027-06-20',
      rovinieta: '2027-01-05', // 8 days away -> 1 reminder
    },
  }, today);

  assert.equal(plan.reminders.length, 5);
  const stampNow = new Date('2026-12-28T10:00:00Z');
  const ics = buildIcs(plan.reminders, stampNow);

  // Every line break is CRLF (no bare LF or bare CR).
  assert.ok(ics.endsWith('\r\n'));
  assert.equal(ics.replace(/\r\n/g, '').includes('\n'), false);
  assert.equal(ics.replace(/\r\n/g, '').includes('\r'), false);

  const rawLines = ics.slice(0, -2).split('\r\n');
  for (const line of rawLines) {
    const bytes = encoder.encode(line).length;
    assert.ok(bytes <= 75, `Line exceeds 75 bytes (${bytes}): ${line}`);
  }

  // Unfolding restores every diacritic without corrupting multi-byte UTF-8 characters.
  const unfolded = ics.replace(/\r\n[ \t]/g, '');
  assert.ok(!unfolded.includes('\uFFFD'), 'Unfolded ICS contains replacement characters');

  const events = unfolded.match(/BEGIN:VEVENT[\s\S]*?END:VEVENT/g) ?? [];
  assert.equal(events.length, plan.reminders.length);

  // Stable and unique UIDs matching the format `<doc>-<expiry>-<offset>@kmreali.ro`.
  const uids = [...unfolded.matchAll(/^UID:(.+)$/gm)].map((m) => m[1].trim());
  assert.equal(uids.length, 5);
  assert.equal(new Set(uids).size, 5);
  assert.deepEqual(uids, [
    'rca-2027-03-14-14@kmreali.ro',
    'rca-2027-03-14-1@kmreali.ro',
    'itp-2027-06-20-14@kmreali.ro',
    'itp-2027-06-20-1@kmreali.ro',
    'rovinieta-2027-01-05-1@kmreali.ro',
  ]);
  // Stable across repeated calls.
  assert.equal(buildIcs(plan.reminders, stampNow), ics);

  // Local time with no timezone, 15 minutes long, free time and start alarm.
  assert.ok(unfolded.includes('DTSTART:20270228T100000\r\n'));
  assert.ok(unfolded.includes('DTEND:20270228T101500\r\n'));
  assert.equal((unfolded.match(/TRANSP:TRANSPARENT/g) ?? []).length, 5);
  assert.equal((unfolded.match(/TRIGGER:PT0S/g) ?? []).length, 5);

  // Escaped commas and intact diacritics in summaries and descriptions.
  assert.ok(unfolded.includes('SUMMARY:RCA expiră pe 14 martie 2027\r\n'));
  assert.ok(unfolded.includes('SUMMARY:Rovinieta expiră pe 5 ianuarie 2027\r\n'));
  assert.ok(unfolded.includes('După ce ai rezolvat\\, pune data nouă: https://kmreali.ro/memento-rca-itp-rovinieta/'));
  assert.ok(unfolded.includes('Prețuri și canale oficiale: https://kmreali.ro/ghiduri/rovinieta/'));

  // Direct unit check on escaping and folding with diacritics right on the 75-byte boundary.
  assert.equal(escapeIcsText('a\\b;c,d\ne\r\nf'), 'a\\\\b\\;c\\,d\\ne\\nf');
  const heavyDiacritics = `DESCRIPTION:${'ăâîșț'.repeat(25)}`;
  const folded = foldIcsLine(heavyDiacritics);
  for (const part of folded.split('\r\n')) {
    assert.ok(encoder.encode(part).length <= 75);
  }
  assert.equal(folded.replace(/\r\n /g, ''), heavyDiacritics);
});

test('Google Calendar URL decodes back to title, dates, timezone, free time, details and optional repeat', () => {
  const today = new Date(2026, 11, 28, 10, 0);

  const twoReminders = evaluateDocument('rca', '2027-03-14', today).reminders;
  const urlTwo = new URL(buildGoogleCalendarUrl(twoReminders));
  assert.equal(`${urlTwo.origin}${urlTwo.pathname}`, 'https://calendar.google.com/calendar/render');
  assert.equal(urlTwo.searchParams.get('action'), 'TEMPLATE');
  assert.equal(urlTwo.searchParams.get('text'), 'RCA expiră pe 14 martie 2027');
  assert.equal(urlTwo.searchParams.get('dates'), '20270228T100000/20270228T101500');
  assert.equal(urlTwo.searchParams.get('ctz'), 'Europe/Bucharest');
  assert.equal(urlTwo.searchParams.get('recur'), 'RRULE:FREQ=DAILY;INTERVAL=13;COUNT=2');
  assert.equal(urlTwo.searchParams.get('crm'), 'AVAILABLE');
  assert.equal(
    urlTwo.searchParams.get('details'),
    `${docs.rca.eventDescription}\n\n${eventFooter}`,
  );

  // Only one reminder left (expires in 5 days): drop recur.
  const oneReminder = evaluateDocument('rovinieta', '2027-01-02', today).reminders;
  assert.equal(oneReminder.length, 1);
  const urlOne = new URL(buildGoogleCalendarUrl(oneReminder));
  assert.equal(urlOne.searchParams.get('text'), 'Rovinieta expiră pe 2 ianuarie 2027');
  assert.equal(urlOne.searchParams.get('dates'), '20270101T100000/20270101T101500');
  assert.equal(urlOne.searchParams.has('recur'), false);
  assert.equal(urlOne.searchParams.get('crm'), 'AVAILABLE');
});

test('broken, unknown or older saved data starts fresh', () => {
  for (const raw of [
    null,
    undefined,
    'text',
    42,
    [],
    {},
    { version: 0, dates: { rca: '2027-03-14' } },
    { version: 2, dates: { rca: '2027-03-14' } },
    { version: 1, dates: 'bad' },
  ]) {
    assert.deepEqual(clean(raw), initial());
  }

  // Rejects impossible calendar dates and unknown keys, keeps valid ones.
  assert.equal(isValidIsoDate('2028-02-29'), true);
  assert.equal(isValidIsoDate('2027-02-29'), false);
  assert.equal(isValidIsoDate('2027-13-01'), false);

  const cleaned = clean({
    version: 1,
    dates: {
      rca: '2027-03-14',
      itp: '2027-02-29',
      rovinieta: 'not-a-date',
      casco: '2027-05-01',
    },
  });
  assert.deepEqual(cleaned, {
    version: 1,
    dates: { rca: '2027-03-14', itp: '', rovinieta: '' },
  });
});

test('platform detection separates Android, iPhone/iPad and desktop', () => {
  const androidUa = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/131.0.0.0 Mobile Safari/537.36';
  const iphoneUa = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Version/18.1 Mobile/15E148 Safari/604.1';
  const macUa = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.1 Safari/605.1.15';

  assert.equal(isAndroid(androidUa), true);
  assert.equal(isIOS(androidUa, 5), false);

  assert.equal(isAndroid(iphoneUa), false);
  assert.equal(isIOS(iphoneUa, 5), true);

  // Desktop Mac vs iPadOS requesting desktop site
  assert.equal(isIOS(macUa, 0), false);
  assert.equal(isIOS(macUa, 5), true);
});
