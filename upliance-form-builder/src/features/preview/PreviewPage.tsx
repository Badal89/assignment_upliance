import { useSelector } from "react-redux";
import type { RootState } from "../../app/store";
import {
  Box,
  Button,
  Checkbox,
  FormControl,
  FormControlLabel,
  FormHelperText,
  InputLabel,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import { useState, useEffect } from "react";
import type { Field } from "../builder/formBuilderSlice";
import { saveResponse } from "../../utils/localStorage";

export default function PreviewPage() {
  const form = useSelector((state: RootState) => state.formBuilder.currentForm);
  const [values, setValues] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (form?.fields) {
      const initialVals: Record<string, any> = {};
      form.fields.forEach((f) => {
        initialVals[f.id] = f.type === "checkbox" ? false : "";
      });
      setValues(initialVals);
    }
  }, [form]);

  const handleChange = (id: string, value: any) => {
    setValues((prev) => ({ ...prev, [id]: value }));
  };

  const validateField = (field: Field, value: any) => {
    if (field.required && (value === "" || value === undefined || value === null)) {
      return "This field is required";
    }
    if (field.validations) {
      if (field.validations.minLength && value?.length < field.validations.minLength) {
        return `Minimum length is ${field.validations.minLength}`;
      }
      if (field.validations.maxLength && value?.length > field.validations.maxLength) {
        return `Maximum length is ${field.validations.maxLength}`;
      }
      if (field.validations.emailFormat && value && !/\S+@\S+\.\S+/.test(value)) {
        return "Invalid email format";
      }
      if (field.validations.passwordRule && value && !/^(?=.*\d).{8,}$/.test(value)) {
        return "Password must be 8+ chars with at least 1 number";
      }
    }
    return "";
  };

  const handleSubmit = () => {
    const newErrors: Record<string, string> = {};
    form.fields.forEach((f) => {
      const err = validateField(f, values[f.id]);
      if (err) newErrors[f.id] = err;
    });
    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      const formId = form.id || crypto.randomUUID();
      saveResponse(formId, values);
      alert("Form submitted successfully!");

      const resetVals: Record<string, any> = {};
      form.fields.forEach((f) => {
        resetVals[f.id] = f.type === "checkbox" ? false : "";
      });
      setValues(resetVals);
    }
  };

  const renderField = (field: Field) => {
    switch (field.type) {
      case "text":
      case "number":
      case "date":
        return (
          <TextField
            key={field.id}
            label={field.label}
            type={field.type}
            value={values[field.id] ?? ""}
            onChange={(e) =>
              handleChange(
                field.id,
                field.type === "number" ? Number(e.target.value) : e.target.value
              )
            }
            fullWidth
            margin="normal"
            error={!!errors[field.id]}
            helperText={errors[field.id]}
            InputLabelProps={{ shrink: true }}
          />
        );

      case "textarea":
        return (
          <TextField
            key={field.id}
            label={field.label}
            value={values[field.id] ?? ""}
            onChange={(e) => handleChange(field.id, e.target.value)}
            fullWidth
            margin="normal"
            multiline
            rows={4}
            error={!!errors[field.id]}
            helperText={errors[field.id]}
          />
        );

      case "select":
        return (
          <FormControl key={field.id} fullWidth margin="normal" error={!!errors[field.id]}>
            <InputLabel>{field.label}</InputLabel>
            <Select
              value={values[field.id] ?? ""}
              onChange={(e) => handleChange(field.id, e.target.value)}
              label={field.label}
            >
              {field.options?.map((opt, idx) => (
                <MenuItem key={idx} value={opt}>
                  {opt}
                </MenuItem>
              ))}
            </Select>
            <FormHelperText>{errors[field.id]}</FormHelperText>
          </FormControl>
        );

      case "radio":
        return (
          <FormControl key={field.id} component="fieldset" margin="normal" error={!!errors[field.id]}>
            <Typography>{field.label}</Typography>
            <RadioGroup
              value={values[field.id] ?? ""}
              onChange={(e) => handleChange(field.id, e.target.value)}
            >
              {field.options?.map((opt, idx) => (
                <FormControlLabel key={idx} value={opt} control={<Radio />} label={opt} />
              ))}
            </RadioGroup>
            <FormHelperText>{errors[field.id]}</FormHelperText>
          </FormControl>
        );

      case "checkbox":
        return (
          <FormControlLabel
            key={field.id}
            control={
              <Checkbox
                checked={!!values[field.id]}
                onChange={(e) => handleChange(field.id, e.target.checked)}
              />
            }
            label={field.label}
          />
        );

      default:
        return null;
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Preview Form: {form.name || "(unsaved)"}
      </Typography>

      {form.fields.length === 0 && <Typography>No fields added</Typography>}

      {form.fields.map((f) => (
        <Box key={f.id}>{renderField(f)}</Box>
      ))}

      {form.fields.length > 0 && (
        <Button variant="contained" sx={{ mt: 2 }} onClick={handleSubmit}>
          Submit
        </Button>
      )}
    </Box>
  );
}
