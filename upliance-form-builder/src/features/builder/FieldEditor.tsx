import { useState } from "react";
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  TextField,
  Checkbox,
  FormControlLabel,
  Typography,
  MenuItem,
  Button,
  Select,
  FormControl,
  InputLabel,
  Box,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../../app/store";
import { updateField } from "./formBuilderSlice";
import type { Field } from "./formBuilderSlice";

interface Props {
  fieldId: string;
}

export default function FieldEditor({ fieldId }: Props) {
  const dispatch = useDispatch();
  const field = useSelector((state: RootState) =>
    state.formBuilder.currentForm.fields.find((f) => f.id === fieldId)
  );
  const allFields = useSelector(
    (state: RootState) => state.formBuilder.currentForm.fields
  );

  const [optionValue, setOptionValue] = useState("");

  if (!field) return null;

  const handleChange = (changes: Partial<Field>) => {
    dispatch(updateField({ id: fieldId, changes }));
  };

  return (
    <Accordion>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Typography>
          {field.label} ({field.type})
        </Typography>
      </AccordionSummary>

      <AccordionDetails sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <TextField
          label="Label"
          value={field.label}
          onChange={(e) => handleChange({ label: e.target.value })}
        />

        <FormControlLabel
          control={
            <Checkbox
              checked={field.required}
              onChange={(e) => handleChange({ required: e.target.checked })}
            />
          }
          label="Required"
        />

        <TextField
          label="Default Value"
          value={field.defaultValue}
          onChange={(e) => handleChange({ defaultValue: e.target.value })}
        />

        <Box sx={{ display: "flex", gap: 1 }}>
          <TextField
            label="Min"
            type="number"
            value={field.validations.minLength ?? ""}
            onChange={(e) =>
              handleChange({
                validations: {
                  ...field.validations,
                  minLength: e.target.value ? parseInt(e.target.value) : undefined,
                },
              })
            }
            sx={{ width: 120 }}
          />
          <TextField
            label="Max"
            type="number"
            value={field.validations.maxLength ?? ""}
            onChange={(e) =>
              handleChange({
                validations: {
                  ...field.validations,
                  maxLength: e.target.value ? parseInt(e.target.value) : undefined,
                },
              })
            }
            sx={{ width: 120 }}
          />
        </Box>

        <FormControlLabel
          control={
            <Checkbox
              checked={field.validations.emailFormat ?? false}
              onChange={(e) =>
                handleChange({
                  validations: { ...field.validations, emailFormat: e.target.checked },
                })
              }
            />
          }
          label="Email format"
        />

        <FormControlLabel
          control={
            <Checkbox
              checked={field.validations.passwordRule ?? false}
              onChange={(e) =>
                handleChange({
                  validations: { ...field.validations, passwordRule: e.target.checked },
                })
              }
            />
          }
          label="Password rule (min 8 chars + number)"
        />

        <FormControlLabel
          control={
            <Checkbox
              checked={field.derived.isDerived}
              onChange={(e) =>
                handleChange({
                  derived: { ...field.derived, isDerived: e.target.checked },
                })
              }
            />
          }
          label="Is Derived Field"
        />

        {field.derived.isDerived && (
          <>
            <FormControl fullWidth>
              <InputLabel id={`parents-label-${field.id}`}>Parent Fields</InputLabel>
              <Select
                labelId={`parents-label-${field.id}`}
                multiple
                value={field.derived.parentIds}
                onChange={(e) =>
                  handleChange({
                    derived: {
                      ...field.derived,
                      parentIds: (e.target.value as unknown as string[]) || [],
                    },
                  })
                }
              >
                {allFields
                  .filter((f) => f.id !== field.id)
                  .map((f) => (
                    <MenuItem key={f.id} value={f.id}>
                      {f.label || f.id}
                    </MenuItem>
                  ))}
              </Select>
            </FormControl>

            <TextField
              label="Formula (JS)"
              value={field.derived.formula}
              onChange={(e) =>
                handleChange({
                  derived: { ...field.derived, formula: e.target.value },
                })
              }
              helperText="Use parentVals array in formula. Example: parentVals[0] ? parentVals[0].length : 0"
            />
          </>
        )}

        {(field.type === "select" || field.type === "radio") && (
          <>
            <Box sx={{ display: "flex", gap: 1 }}>
              <TextField
                label="New option"
                value={optionValue}
                onChange={(e) => setOptionValue(e.target.value)}
              />
              <Button
                onClick={() => {
                  const v = optionValue.trim();
                  if (!v) return;
                  handleChange({ options: [...field.options, v] });
                  setOptionValue("");
                }}
              >
                Add
              </Button>
            </Box>
            {field.options.map((o, i) => (
              <Typography key={i}>• {o}</Typography>
            ))}
          </>
        )}
      </AccordionDetails>
    </Accordion>
  );
}
