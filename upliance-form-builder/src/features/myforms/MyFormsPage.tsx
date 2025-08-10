import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../../app/store";
import { loadForm } from "../builder/formBuilderSlice";
import { Box, Button, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { deleteFormSchema } from "../../utils/localStorage";

export default function MyFormsPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const savedForms = useSelector((state: RootState) => state.formBuilder.savedForms);

  const handleDelete = (id: string) => {
    if (window.confirm("Delete this form?")) {
      deleteFormSchema(id);
      window.location.reload(); // Or ideally, dispatch a Redux action to refresh savedForms
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        My Forms
      </Typography>

      {savedForms.length === 0 ? (
        <Typography>No forms saved yet</Typography>
      ) : (
        savedForms.map((form) => (
          <Box
            key={form.id}
            sx={{
              border: "1px solid #ccc",
              borderRadius: 1,
              p: 2,
              mb: 2,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 2,
            }}
          >
            <Typography>
              {form.name}{" "}
              <Typography component="span" variant="caption" color="text.secondary">
                ({new Date(form.createdAt).toLocaleString()})
              </Typography>
            </Typography>

            <Box sx={{ display: "flex", gap: 1 }}>
              <Button
                variant="outlined"
                onClick={() => {
                  dispatch(loadForm(form.id));
                  navigate("/create");
                }}
              >
                Edit
              </Button>

              <Button
                variant="text"
                onClick={() => navigate(`/responses/${form.id}`)}
              >
                View Responses
              </Button>

              <Button variant="outlined" color="error" onClick={() => handleDelete(form.id)}>
                Delete
              </Button>

              <Button
                variant="contained"
                onClick={() => {
                  dispatch(loadForm(form.id));
                  navigate("/preview");
                }}
              >
                Preview
              </Button>
            </Box>
          </Box>
        ))
      )}
    </Box>
  );
}
