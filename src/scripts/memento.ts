// Browser behaviour for /memento-rca-itp-rovinieta/ (Page 1) and /memento-rca-itp-rovinieta/gata/ (Page 2).
import {
  buildGoogleCalendarUrl,
  buildIcs,
  buildPlan,
  clean,
  evaluateDocument,
  formatReminderDateParts,
  initial,
  isAndroid,
  isIOS,
  storageKey,
  type DocEvaluation,
  type MementoState,
} from '../memento/calendar.ts';
import { docIds, docs, messages, type DocId } from '../memento/date.ts';

function readState(): { state: MementoState; storageWorks: boolean } {
  let raw: string | null;
  try {
    raw = localStorage.getItem(storageKey);
  } catch {
    return { state: initial(), storageWorks: false };
  }
  try {
    return { state: clean(JSON.parse(raw ?? 'null')), storageWorks: true };
  } catch {
    // Storage works, but what was saved is damaged: start fresh.
    return { state: initial(), storageWorks: true };
  }
}

function writeState(state: MementoState): boolean {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function initMementoForm(root: HTMLElement) {
  const form = root.querySelector<HTMLFormElement>('[data-memento-form]');
  const formMsg = root.querySelector<HTMLElement>('[data-form-msg]');
  if (!form || !formMsg) return;

  const nextUrl = form.dataset.nextUrl ?? 'gata/';
  const inputs = new Map<DocId, HTMLInputElement>();
  const fieldMsgs = new Map<DocId, HTMLElement>();

  for (const id of docIds) {
    const input = root.querySelector<HTMLInputElement>(`[data-date-input="${id}"]`);
    const msg = root.querySelector<HTMLElement>(`[data-field-msg="${id}"]`);
    if (input) inputs.set(id, input);
    if (msg) fieldMsgs.set(id, msg);
  }

  function showFormMessage(text: string, tone: 'error' | 'info' = 'error') {
    formMsg!.textContent = text;
    formMsg!.dataset.tone = text ? tone : '';
    formMsg!.hidden = !text;
  }

  function renderFieldFeedback(id: DocId, evaluation: DocEvaluation) {
    const input = inputs.get(id);
    const msg = fieldMsgs.get(id);
    if (!input || !msg) return;

    const card = input.closest<HTMLElement>('[data-doc-card]');
    msg.textContent = evaluation.message;
    msg.hidden = !evaluation.message;
    msg.dataset.tone = evaluation.error
      ? 'error'
      : evaluation.status === 'today' || evaluation.status === 'tomorrow'
        ? 'urgent'
        : evaluation.status === 'soon'
          ? 'info'
          : '';

    input.setAttribute('aria-invalid', String(evaluation.error));
    if (card) card.dataset.status = evaluation.status;
  }

  /** A half-typed date reads as empty, so without this check it would be dropped in silence. */
  function showIfIncomplete(id: DocId): boolean {
    const input = inputs.get(id);
    const msg = fieldMsgs.get(id);
    if (!input || !msg || !input.validity.badInput) return false;
    msg.textContent = messages.incomplete;
    msg.hidden = false;
    msg.dataset.tone = 'error';
    input.setAttribute('aria-invalid', 'true');
    return true;
  }

  function readFormState(): MementoState {
    const state = initial();
    for (const id of docIds) {
      state.dates[id] = inputs.get(id)?.value.trim() ?? '';
    }
    return state;
  }

  const loaded = readState();
  const today = new Date();
  for (const id of docIds) {
    const input = inputs.get(id);
    if (!input) continue;
    const saved = loaded.state.dates[id];
    if (saved) {
      input.value = saved;
      renderFieldFeedback(id, evaluateDocument(id, saved, today));
    }
    input.addEventListener('change', () => {
      showFormMessage('');
      renderFieldFeedback(id, evaluateDocument(id, input.value.trim(), new Date()));
    });
    input.addEventListener('input', () => {
      showFormMessage('');
      if (!input.value.trim()) {
        renderFieldFeedback(id, evaluateDocument(id, '', new Date()));
      }
    });
  }

  if (!loaded.storageWorks) {
    showFormMessage(messages.storageBlocked, 'error');
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    showFormMessage('');

    const now = new Date();
    const state = readFormState();
    const plan = buildPlan(state, now);

    for (const evaluation of plan.documents) {
      renderFieldFeedback(evaluation.docId, evaluation);
    }

    const incomplete = docIds.filter(showIfIncomplete);
    if (incomplete.length > 0) {
      inputs.get(incomplete[0])?.focus();
      return;
    }

    if (plan.filledCount === 0) {
      showFormMessage(messages.empty, 'error');
      inputs.get('rca')?.focus();
      return;
    }

    if (plan.hasErrors) {
      const firstBad = plan.documents.find((doc) => doc.error);
      if (firstBad) inputs.get(firstBad.docId)?.focus();
      return;
    }

    if (plan.reminders.length === 0) {
      // Every filled document expires today or tomorrow: keep the driver on Page 1 with the urgent notice visible.
      const firstUrgent = plan.documents.find((doc) => doc.status === 'today' || doc.status === 'tomorrow');
      if (firstUrgent) inputs.get(firstUrgent.docId)?.focus();
      return;
    }

    if (!writeState(state)) {
      showFormMessage(messages.storageBlocked, 'error');
      return;
    }

    window.location.assign(nextUrl);
  });

  root.classList.add('is-ready');
}

export function initMementoReady(root: HTMLElement) {
  const emptyState = root.querySelector<HTMLElement>('[data-empty-state]');
  const readyState = root.querySelector<HTMLElement>('[data-ready-state]');
  const list = root.querySelector<HTMLUListElement>('[data-reminder-list]');
  const actions = root.querySelector<HTMLElement>('[data-actions]');
  const icsBlock = root.querySelector<HTMLElement>('[data-option="ics"]');
  const googleBlock = root.querySelector<HTMLElement>('[data-option="google"]');
  const icsLink = root.querySelector<HTMLAnchorElement>('[data-ics-link]');
  const googleList = root.querySelector<HTMLElement>('[data-google-links]');

  if (!emptyState || !readyState || !list || !actions || !icsBlock || !googleBlock || !icsLink || !googleList) return;

  const { state, storageWorks } = readState();
  if (!storageWorks) {
    emptyState.hidden = false;
    readyState.hidden = true;
    return;
  }

  const now = new Date();
  const plan = buildPlan(state, now);

  if (plan.filledCount === 0 || plan.hasErrors || plan.reminders.length === 0) {
    // If saved dates are empty, invalid or all expired/urgent with no reminders left, show the empty/return panel.
    const urgentNotes = plan.documents.filter((doc) => doc.status === 'today' || doc.status === 'tomorrow');
    if (urgentNotes.length > 0 && !plan.hasErrors) {
      const urgentEl = root.querySelector<HTMLElement>('[data-empty-urgent]');
      if (urgentEl) {
        urgentEl.replaceChildren(
          ...urgentNotes.map((doc) => {
            const p = document.createElement('p');
            const strong = document.createElement('strong');
            strong.textContent = `${docs[doc.docId].name}: `;
            p.append(strong, doc.message);
            return p;
          }),
        );
        urgentEl.hidden = false;
      }
    }
    emptyState.hidden = false;
    readyState.hidden = true;
    return;
  }

  // Render reminder summary lines with signal-yellow highlight on the reminder dates.
  const rows: HTMLLIElement[] = [];
  for (const doc of plan.documents) {
    if (doc.status === 'empty') continue;
    const item = document.createElement('li');
    item.className = 'mm-summary-row';
    const label = document.createElement('strong');
    label.textContent = `${docs[doc.docId].name}: `;

    if (doc.reminders.length === 0) {
      item.classList.add('mm-summary-row-urgent');
      item.append(label, doc.message);
      rows.push(item);
      continue;
    }

    const parts = formatReminderDateParts(doc.reminders.map((r) => r.date));
    item.append(label);
    parts.forEach((part, index) => {
      if (index > 0) item.append(' și ');
      const mark = document.createElement('mark');
      mark.className = 'mm-date';
      mark.textContent = part;
      item.append(mark);
    });
    item.append(', la ora 10:00');
    rows.push(item);
  }
  list.replaceChildren(...rows);

  // Build the .ics Blob URL ahead of the tap so Button 1 is a plain link.
  const icsContent = buildIcs(plan.reminders, now);
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  icsLink.href = URL.createObjectURL(blob);

  const ua = navigator.userAgent ?? '';
  const ios = isIOS(ua, navigator.maxTouchPoints ?? 0);
  const android = isAndroid(ua);

  if (ios) {
    icsLink.removeAttribute('download');
  } else {
    icsLink.setAttribute('download', 'memento-kmreali.ics');
  }

  // Build one Google Calendar link per document with reminders.
  const googleButtons: HTMLAnchorElement[] = [];
  for (const doc of plan.documents) {
    if (doc.reminders.length === 0) continue;
    const link = document.createElement('a');
    link.className = android ? 'mm-btn mm-btn-primary' : 'mm-btn mm-btn-secondary';
    link.href = buildGoogleCalendarUrl(doc.reminders);
    link.target = '_blank';
    link.rel = 'noopener';
    link.append(`${docs[doc.docId].eventName} în Google Calendar`);
    const sr = document.createElement('span');
    sr.className = 'sr-only';
    sr.textContent = ' (filă nouă)';
    link.append(sr);
    googleButtons.push(link);
  }
  googleList.replaceChildren(...googleButtons);
  // These links carry the document and its date. Google Analytics logs the address of every outbound link
  // from a listener on the document, so the click must not get that far. The link itself still opens.
  for (const type of ['click', 'auxclick']) {
    googleList.addEventListener(type, (event) => event.stopPropagation());
  }

  // Always show both options: Google first on Android, .ics file first everywhere else.
  if (android) {
    actions.prepend(googleBlock);
    googleBlock.classList.add('mm-option-primary');
    icsBlock.classList.remove('mm-option-primary');
    icsLink.className = 'mm-btn mm-btn-secondary';
  } else {
    actions.prepend(icsBlock);
    icsBlock.classList.add('mm-option-primary');
    googleBlock.classList.remove('mm-option-primary');
    icsLink.className = 'mm-btn mm-btn-primary';
  }

  emptyState.hidden = true;
  readyState.hidden = false;
  root.classList.add('is-ready');
}
