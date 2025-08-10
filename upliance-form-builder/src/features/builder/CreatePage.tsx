import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../../app/store";
import type { FieldType } from "./formBuilderSlice";
import {
  addField,
  deleteField,
  moveFieldUp,
  moveFieldDown,
  saveCurrentForm,
  setFormName,
} from "./formBuilderSlice";
import {
  Button,
  MenuItem,
  Select,
  TextField,
  Typography,
  Box,
  IconButton,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import FieldEditor from "./FieldEditor";

export default function CreatePage() {
  const dispatch = useDispatch();
  const fields = useSelector(
    (state: RootState) => state.formBuilder.currentForm.fields
  );
  const formName = useSelector(
    (state: RootState) => state.formBuilder.currentForm.name
  );

  const [fieldType, setFieldType] = useState<FieldType>("text");
  const [label, setLabel] = useState("");

  const handleAdd = () => {
    if (!label.trim()) {
      alert("Please enter a label");
      return;
    }
    dispatch(addField({ type: fieldType, label }));
    setLabel("");
  };

  const handleSave = () => {
    if (!formName.trim()) {
      alert("Please enter form name");
      return;
    }
    dispatch(saveCurrentForm());
    alert("Form saved successfully!");
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Form Builder
      </Typography>

      <TextField
        value={formName}
        onChange={(e) => dispatch(setFormName(e.target.value))}
        placeholder="Enter Form Name"
        fullWidth
        sx={{ mb: 2 }}
      />

      <Box sx={{ display: "flex", gap: 2, mb: 3 }}>
        <Select
          value={fieldType}
          onChange={(e) => setFieldType(e.target.value as FieldType)}
          size="small"
        >
          <MenuItem value="text">Text</MenuItem>
          <MenuItem value="number">Number</MenuItem>
          <MenuItem value="textarea">Textarea</MenuItem>
          <MenuItem value="select">Select</MenuItem>
          <MenuItem value="radio">Radio</MenuItem>
          <MenuItem value="checkbox">Checkbox</MenuItem>
          <MenuItem value="date">Date</MenuItem>
        </Select>

        <TextField
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Field Label"
          size="small"
        />

        <Button variant="contained" onClick={handleAdd}>
          Add Field
        </Button>
      </Box>

      {fields.length === 0 && <Typography>No fields yet</Typography>}

      {fields.map((f, index) => (
        <Box
          key={f.id}
          sx={{
            mb: 2,
            border: "1px solid #ccc",
            borderRadius: 1,
            p: 1,
          }}
        >
          <Box
            sx={{
              display: "flex",
              justifyContent: "flex-end",
              mb: 1,
              gap: 1,
            }}
          >
            <IconButton
              onClick={() => dispatch(moveFieldUp(f.id))}
              disabled={index === 0}
              size="small"
            >
              <ArrowUpwardIcon fontSize="small" />
            </IconButton>
            <IconButton
              onClick={() => dispatch(moveFieldDown(f.id))}
              disabled={index === fields.length - 1}
              size="small"
            >
              <ArrowDownwardIcon fontSize="small" />
            </IconButton>
            <IconButton
              onClick={() => dispatch(deleteField(f.id))}
              size="small"
              color="error"
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Box>
          <FieldEditor fieldId={f.id} />
        </Box>
      ))}

      {fields.length > 0 && (
        <Button variant="contained" color="success" onClick={handleSave}>
          Save Form
        </Button>
      )}
    </Box>
  );
}
