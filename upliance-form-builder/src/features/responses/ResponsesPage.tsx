import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Paper,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import { useState, useEffect } from "react";
import type { FormResponse } from "../../utils/localStorage";
import { loadResponses } from "../../utils/localStorage";

export default function ResponsesPage() {
  const { formId } = useParams();
  const navigate = useNavigate();
  const [responses, setResponses] = useState<FormResponse[]>([]);

  // Load responses from localStorage on component mount or formId change
  useEffect(() => {
    if (formId) {
      const data = loadResponses(formId);
      setResponses(data);
    }
  }, [formId]);

  if (responses.length === 0) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography>No responses yet</Typography>
        <Button sx={{ mt: 2 }} variant="contained" onClick={() => navigate("/myforms")}>
          Back to My Forms
        </Button>
      </Box>
    );
  }

  // Export responses as JSON file
  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(responses, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `form_${formId}_responses.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Export responses as CSV file
  const exportCSV = () => {
    if (!responses.length) return;

    const headers = Object.keys(responses[0].data);
    const rows = responses.map((r) =>
      headers.map((h) => {
        const val = r.data[h] ?? "";
        // Escape quotes and commas in CSV values
        if (typeof val === "string" && (val.includes(",") || val.includes('"') || val.includes("\n"))) {
          return `"${val.replace(/"/g, '""')}"`;
        }
        return String(val);
      })
    );
    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `form_${formId}_responses.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Responses ({responses.length})
      </Typography>

      <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
        <Button variant="outlined" onClick={() => navigate("/myforms")}>
          Back to My Forms
        </Button>
        <Button variant="contained" onClick={exportJSON}>
          Export JSON
        </Button>
        <Button variant="contained" color="secondary" onClick={exportCSV}>
          Export CSV
        </Button>
      </Box>

      {responses.map((response, idx) => (
        <Paper key={response.submittedAt ?? idx} sx={{ p: 2, mb: 3 }}>
          <Typography variant="caption" display="block" gutterBottom>
            Submitted: {new Date(response.submittedAt).toLocaleString()}
          </Typography>

          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell><b>Field</b></TableCell>
                  <TableCell><b>Value</b></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {Object.entries(response.data).map(([key, value]) => (
                  <TableRow key={key}>
                    <TableCell>{key}</TableCell>
                    <TableCell>{String(value)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      ))}
    </Box>
  );
}
