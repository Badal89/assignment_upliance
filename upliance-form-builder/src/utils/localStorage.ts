import type { FormSchema } from "../features/builder/formBuilderSlice";

const FORMS_KEY = "upliance_forms";
const RESPONSES_KEY = "upliance_responses";

export interface FormResponse {
  submittedAt: string;
  data: Record<string, any>;
}

export function loadAllForms(): FormSchema[] {
  try {
    const raw = localStorage.getItem(FORMS_KEY);
    return raw ? (JSON.parse(raw) as FormSchema[]) : [];
  } catch {
    return [];
  }
}

export function saveAllForms(forms: FormSchema[]) {
  try {
    localStorage.setItem(FORMS_KEY, JSON.stringify(forms));
  } catch {}
}

export function saveFormSchema(form: FormSchema) {
  const all = loadAllForms();
  const idx = all.findIndex((f) => f.id === form.id);
  if (idx >= 0) {
    all[idx] = form;
  } else {
    all.push(form);
  }
  saveAllForms(all);
}

export function deleteFormSchema(formId: string) {
  const all = loadAllForms().filter(f => f.id !== formId);
  saveAllForms(all);

  const raw = localStorage.getItem(RESPONSES_KEY);
  if (raw) {
    const allResponses = JSON.parse(raw);
    delete allResponses[formId];
    localStorage.setItem(RESPONSES_KEY, JSON.stringify(allResponses));
  }
}

export function loadResponses(formId: string): FormResponse[] {
  try {
    const raw = localStorage.getItem(RESPONSES_KEY);
    if (!raw) return [];
    const all = JSON.parse(raw) as Record<string, FormResponse[]>;
    return Array.isArray(all[formId]) ? all[formId] : [];
  } catch {
    return [];
  }
}

export function saveResponse(formId: string, data: Record<string, any>) {
  try {
    const raw = localStorage.getItem(RESPONSES_KEY);
    const all: Record<string, FormResponse[]> = raw ? JSON.parse(raw) : {};
    if (!Array.isArray(all[formId])) {
      all[formId] = [];
    }
    all[formId].push({
      submittedAt: new Date().toISOString(),
      data,
    });
    localStorage.setItem(RESPONSES_KEY, JSON.stringify(all));
  } catch {}
}
