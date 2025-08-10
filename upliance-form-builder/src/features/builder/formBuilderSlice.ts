import { createSlice, nanoid } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import { loadAllForms, saveFormSchema } from "../../utils/localStorage";

export type FieldType =
  | "text"
  | "number"
  | "textarea"
  | "select"
  | "radio"
  | "checkbox"
  | "date";

export interface Field {
  id: string;
  type: FieldType;
  label: string;
  required: boolean;
  defaultValue: string;
  validations: {
    minLength?: number;
    maxLength?: number;
    emailFormat?: boolean;
    passwordRule?: boolean;
  };
  derived: {
    isDerived: boolean;
    parentIds: string[];
    formula: string;
  };
  options: string[];
}

export interface FormSchema {
  id: string;
  name: string;
  createdAt: string;
  fields: Field[];
}

interface FormBuilderState {
  currentForm: FormSchema;
  savedForms: FormSchema[];
}

const initialState: FormBuilderState = {
  currentForm: {
    id: nanoid(),
    name: "",
    createdAt: new Date().toISOString(),
    fields: [],
  },
  savedForms: loadAllForms(),
};

const formBuilderSlice = createSlice({
  name: "formBuilder",
  initialState,
  reducers: {
    setFormName(state, action: PayloadAction<string>) {
      state.currentForm.name = action.payload;
    },
    addField(state, action: PayloadAction<{ type: FieldType; label: string }>) {
      const { type, label } = action.payload;
      state.currentForm.fields.push({
        id: nanoid(),
        type,
        label,
        required: false,
        defaultValue: "",
        validations: {},
        derived: { isDerived: false, parentIds: [], formula: "" },
        options: [],
      });
    },
    deleteField(state, action: PayloadAction<string>) {
      state.currentForm.fields = state.currentForm.fields.filter(
        (f) => f.id !== action.payload
      );
    },
    moveFieldUp(state, action: PayloadAction<string>) {
      const idx = state.currentForm.fields.findIndex((f) => f.id === action.payload);
      if (idx > 0) {
        [state.currentForm.fields[idx - 1], state.currentForm.fields[idx]] = [
          state.currentForm.fields[idx],
          state.currentForm.fields[idx - 1],
        ];
      }
    },
    moveFieldDown(state, action: PayloadAction<string>) {
      const idx = state.currentForm.fields.findIndex((f) => f.id === action.payload);
      if (idx >= 0 && idx < state.currentForm.fields.length - 1) {
        [state.currentForm.fields[idx], state.currentForm.fields[idx + 1]] = [
          state.currentForm.fields[idx + 1],
          state.currentForm.fields[idx],
        ];
      }
    },
    updateField(state, action: PayloadAction<{ id: string; changes: Partial<Field> }>) {
      const field = state.currentForm.fields.find((f) => f.id === action.payload.id);
      if (field) Object.assign(field, action.payload.changes);
    },
    saveCurrentForm(state) {
      const formToSave: FormSchema = {
        ...state.currentForm,
        id: state.currentForm.id || nanoid(),
        createdAt: state.currentForm.createdAt || new Date().toISOString(),
      };
      const idx = state.savedForms.findIndex((f) => f.id === formToSave.id);
      if (idx >= 0) state.savedForms[idx] = formToSave;
      else state.savedForms.push(formToSave);
      saveFormSchema(formToSave);
      state.currentForm = { ...formToSave };
    },
    loadForm(state, action: PayloadAction<string>) {
      const form = state.savedForms.find((f) => f.id === action.payload);
      if (form) state.currentForm = { ...form };
    },
    setSavedForms(state, action: PayloadAction<FormSchema[]>) {
      state.savedForms = action.payload;
      try {
        localStorage.setItem("upliance_forms", JSON.stringify(action.payload));
      } catch {}
    },
  },
});

export const {
  setFormName,
  addField,
  deleteField,
  moveFieldUp,
  moveFieldDown,
  updateField,
  saveCurrentForm,
  loadForm,
  setSavedForms,
} = formBuilderSlice.actions;

export default formBuilderSlice.reducer;
