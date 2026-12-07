import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SaveIcon from "@mui/icons-material/Save";
import { supabase } from "../lib/supabaseClient";

export default function AddColis() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    code_envoi: "",
    destinataire_nom: "",
    destinataire_telephone: "",
    adresse: "",
    statut: "En cours",
  });

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  function handleChange(field) {
    return (e) => {
      setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    };
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setSubmitting(true);

    const payload = {
      code_envoi: formData.code_envoi.trim(),
      destinataire_nom: formData.destinataire_nom.trim(),
      destinataire_telephone: formData.destinataire_telephone.trim(),
      adresse: formData.adresse.trim(),
      statut: formData.statut,
      facteur_id: null,
    };

    const { data, error } = await supabase
      .from("colis")
      .insert([payload])
      .select("colis_id, code_envoi, code_secret_client")
      .single();

    setSubmitting(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setSuccessMsg(
      `Colis ${data.code_envoi} (#${data.colis_id}) ajouté avec succès — Code secret généré : ${data.code_secret_client}`
    );

    setFormData({
      code_envoi: "",
      destinataire_nom: "",
      destinataire_telephone: "",
      adresse: "",
      statut: "En cours",
    });

    setTimeout(() => {
      navigate("/orders");
    }, 1200);
  }

  return (
    <Box sx={{ maxWidth: 680, mx: "auto" }}>
      <Box sx={{ mb: 2, display: "flex", alignItems: "center", gap: 1 }}>
        <Button
          component={Link}
          to="/orders"
          startIcon={<ArrowBackIcon />}
          size="small"
          sx={{ textTransform: "none" }}
        >
          Retour à la liste des colis
        </Button>
      </Box>

      <Paper
        elevation={1}
        sx={{
          p: 3,
          borderRadius: "12px",
          bgcolor: "#ffffff",
          border: "1px solid #e2e8f0",
        }}
      >
        <Typography variant="h5" sx={{ fontWeight: 700, color: "#0f172a" }}>
          Ajouter un Colis
        </Typography>
        <Typography variant="body2" sx={{ color: "#64748b", mt: 0.5, mb: 2.5 }}>
          Le colis est enregistré sans facteur assigné et le code secret client est généré automatiquement
        </Typography>

        {errorMsg && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {errorMsg}
          </Alert>
        )}

        {successMsg && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {successMsg}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          <Stack spacing={2}>
            <TextField
              label="code_envoi"
              placeholder="Ex: AMN-TEST-003"
              required
              fullWidth
              size="small"
              value={formData.code_envoi}
              onChange={handleChange("code_envoi")}
            />

            <TextField
              label="destinataire_nom"
              required
              fullWidth
              size="small"
              value={formData.destinataire_nom}
              onChange={handleChange("destinataire_nom")}
            />

            <TextField
              label="destinataire_telephone"
              required
              fullWidth
              size="small"
              value={formData.destinataire_telephone}
              onChange={handleChange("destinataire_telephone")}
            />

            <TextField
              label="adresse"
              required
              fullWidth
              size="small"
              value={formData.adresse}
              onChange={handleChange("adresse")}
            />

            <FormControl fullWidth size="small">
              <InputLabel id="statut-label">statut</InputLabel>
              <Select
                labelId="statut-label"
                label="statut"
                value={formData.statut}
                onChange={handleChange("statut")}
              >
                <MenuItem value="En cours">En cours</MenuItem>
              </Select>
            </FormControl>

            <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5, pt: 1 }}>
              <Button
                component={Link}
                to="/orders"
                variant="outlined"
                sx={{ textTransform: "none" }}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                variant="contained"
                startIcon={<SaveIcon />}
                disabled={submitting}
                sx={{
                  textTransform: "none",
                  bgcolor: "#ff6d00",
                  "&:hover": { bgcolor: "#e65100" },
                }}
              >
                {submitting ? "Enregistrement..." : "Enregistrer le colis"}
              </Button>
            </Box>
          </Stack>
        </Box>
      </Paper>
    </Box>
  );
}