import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import PersonAdd from "@mui/icons-material/PersonAdd";
import { supabase } from "../lib/supabaseClient";

export default function FacteursPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialFacteurId = searchParams.get("facteurId") || "";

  const [facteurs, setFacteurs] = useState([]);
  const [colisList, setColisList] = useState([]);
  const [selectedFacteurId, setSelectedFacteurId] = useState(initialFacteurId);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [formData, setFormData] = useState({
    matricule: "",
    prenom: "",
    nom: "",
    telephone: "",
    agence_zone: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const loadFacteursData = useCallback(async () => {
    setErrorMsg("");

    const [facteursRes, colisRes] = await Promise.all([
      supabase
        .from("facteurs")
        .select("*")
        .order("facteur_id", { ascending: false }),
      supabase
        .from("colis")
        .select("colis_id, code_envoi, destinataire_nom, adresse, statut, facteur_id")
        .order("colis_id", { ascending: false }),
    ]);

    if (facteursRes.error) {
      setErrorMsg(facteursRes.error.message);
      setLoading(false);
      return;
    }

    const loadedFacteurs = facteursRes.data || [];
    setFacteurs(loadedFacteurs);
    setColisList(!colisRes.error && colisRes.data ? colisRes.data : []);

    if (initialFacteurId) {
      setSelectedFacteurId(String(initialFacteurId));
    } else if (loadedFacteurs.length > 0 && !selectedFacteurId) {
      setSelectedFacteurId(String(loadedFacteurs[0].facteur_id));
    }

    setLoading(false);
  }, [initialFacteurId, selectedFacteurId]);

  useEffect(() => {
    loadFacteursData();
  }, [loadFacteursData]);

  useEffect(() => {
    if (initialFacteurId) {
      setSelectedFacteurId(String(initialFacteurId));
    }
  }, [initialFacteurId]);

  function handleSelectFacteur(id) {
    const strId = String(id);
    setSelectedFacteurId(strId);
    setSearchParams({ facteurId: strId });
  }

  function handleFieldChange(field) {
    return (e) => {
      setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    };
  }

  async function handleAddFacteur(e) {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setSubmitting(true);

    const payload = {
      matricule: formData.matricule.trim(),
      prenom: formData.prenom.trim(),
      nom: formData.nom.trim(),
      telephone: formData.telephone.trim(),
      agence_zone: formData.agence_zone.trim() || null,
    };

    const { data, error } = await supabase
      .from("facteurs")
      .insert([payload])
      .select("*")
      .single();

    setSubmitting(false);

    if (error) {
      setErrorMsg(`Erreur ajout facteur : ${error.message}`);
      return;
    }

    setSuccessMsg(
      `Facteur ${data.prenom || ""} ${data.nom || ""} ajouté avec succès.`
    );
    setFormData({
      matricule: "",
      prenom: "",
      nom: "",
      telephone: "",
      agence_zone: "",
    });

    if (data && data.facteur_id) {
      handleSelectFacteur(data.facteur_id);
    }

    await loadFacteursData();
  }

  if (loading) {
    return <Typography>Chargement des facteurs...</Typography>;
  }

  const activeFacteur =
    facteurs.find((f) => String(f.facteur_id) === String(selectedFacteurId)) ||
    null;

  const activeFacteurColis = activeFacteur
    ? colisList.filter(
        (c) => String(c.facteur_id) === String(activeFacteur.facteur_id)
      )
    : [];

  return (
    <Box sx={{ bgcolor: "#f8fafc", minHeight: "100%" }}>
      <Box sx={{ mb: 2.5 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, color: "#0f172a" }}>
          Gestion des Facteurs
        </Typography>
        <Typography variant="body2" sx={{ color: "#64748b", mt: 0.25 }}>
          Consultez les informations d&apos;un facteur, ses colis pris en charge et ajoutez un nouveau facteur
        </Typography>
      </Box>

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

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "1.4fr 1fr" },
          gap: 2.5,
          alignItems: "start",
        }}
      >
        <Stack spacing={2.5}>
          {activeFacteur && (
            <Paper
              elevation={1}
              sx={{
                p: 2.5,
                borderRadius: "12px",
                bgcolor: "#ffffff",
                border: "1px solid #e2e8f0",
              }}
            >
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                sx={{ mb: 1.5 }}
              >
                <Typography variant="h6" sx={{ fontWeight: 700, color: "#1a237e" }}>
                  Fiche Facteur : {activeFacteur.prenom || ""} {activeFacteur.nom || ""}
                </Typography>
                
              </Stack>

              <Divider sx={{ mb: 2 }} />

              <Stack spacing={0.75} sx={{ mb: 2 }}>
                {Object.entries(activeFacteur).map(([key, value]) => (
                  <Typography key={key} variant="body2">
                    <strong>{key} :</strong>{" "}
                    {value !== null && value !== "" ? String(value) : "-"}
                  </Typography>
                ))}
              </Stack>

              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                Colis associés ({activeFacteurColis.length})
              </Typography>

              {activeFacteurColis.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  Aucun colis rattaché à ce facteur pour le moment.
                </Typography>
              ) : (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>code_envoi</TableCell>
                        <TableCell>destinataire_nom</TableCell>
                        <TableCell>statut</TableCell>
                        <TableCell align="right">Détails</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {activeFacteurColis.map((c) => (
                        <TableRow key={c.colis_id} hover>
                          <TableCell sx={{ fontWeight: 600 }}>{c.code_envoi}</TableCell>
                          <TableCell>{c.destinataire_nom}</TableCell>
                          <TableCell>{c.statut}</TableCell>
                          <TableCell align="right">
                            <Button
                              component={Link}
                              to={`/orders/${c.colis_id}`}
                              size="small"
                              sx={{ textTransform: "none" }}
                            >
                              Voir
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Paper>
          )}

          <Paper
            elevation={1}
            sx={{
              borderRadius: "12px",
              overflow: "hidden",
              bgcolor: "#ffffff",
              border: "1px solid #e2e8f0",
            }}
          >
            <Box sx={{ p: 2, borderBottom: "1px solid #e2e8f0" }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "#0f172a" }}>
                Liste des Facteurs
              </Typography>
            </Box>
            <TableContainer sx={{ overflowX: "auto" }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: "#f8fafc" }}>
                    
                    <TableCell>Nom &amp; Prénom</TableCell>
                    <TableCell>Matricule</TableCell>
                    <TableCell>Téléphone</TableCell>
                    <TableCell>Zone</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {facteurs.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 3 }}>
                        Aucun facteur enregistré.
                      </TableCell>
                    </TableRow>
                  ) : (
                    facteurs.map((f) => {
                      const isSelected =
                        String(f.facteur_id) === String(selectedFacteurId);
                      return (
                        <TableRow
                          key={f.facteur_id}
                          hover
                          selected={isSelected}
                          onClick={() => handleSelectFacteur(f.facteur_id)}
                          sx={{ cursor: "pointer" }}
                        >
                          
                          <TableCell sx={{ fontWeight: 600, color: "#1a237e" }}>
                            {`${f.prenom || ""} ${f.nom || ""}`.trim() ||
                              `Facteur #${f.facteur_id}`}
                          </TableCell>
                          <TableCell>{f.matricule || "-"}</TableCell>
                          <TableCell>{f.telephone || "-"}</TableCell>
                          <TableCell>{f.agence_zone || "-"}</TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Stack>

        <Paper
          elevation={1}
          sx={{
            p: 2.5,
            borderRadius: "12px",
            bgcolor: "#ffffff",
            border: "1px solid #e2e8f0",
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 700, color: "#0f172a", mb: 0.5 }}>
            Ajouter un Facteur
          </Typography>
          <Typography variant="body2" sx={{ color: "#64748b", mb: 2 }}>
            Ajoutez un nouveau livreur / facteur dans la base de données
          </Typography>

          <Box component="form" onSubmit={handleAddFacteur}>
            <Stack spacing={2}>
              <TextField
                label="matricule"
                placeholder="Ex: FAC-003"
                required
                fullWidth
                size="small"
                value={formData.matricule}
                onChange={handleFieldChange("matricule")}
              />

              <TextField
                label="prenom"
                placeholder="Ex: Mohammed"
                required
                fullWidth
                size="small"
                value={formData.prenom}
                onChange={handleFieldChange("prenom")}
              />

              <TextField
                label="nom"
                placeholder="Ex: Amine"
                required
                fullWidth
                size="small"
                value={formData.nom}
                onChange={handleFieldChange("nom")}
              />

              <TextField
                label="telephone"
                placeholder="Ex: 0600020003"
                fullWidth
                size="small"
                value={formData.telephone}
                onChange={handleFieldChange("telephone")}
              />

              

              <TextField
                label="agence_zone"
                placeholder="Ex: Rabat - Hay Riad"
                fullWidth
                size="small"
                value={formData.agence_zone}
                onChange={handleFieldChange("agence_zone")}
              />

              <Button
                type="submit"
                variant="contained"
                startIcon={<PersonAdd />}
                disabled={submitting}
                sx={{
                  textTransform: "none",
                  bgcolor: "#ff6d00",
                  "&:hover": { bgcolor: "#e65100" },
                }}
              >
                {submitting ? "Ajout en cours..." : "Ajouter le facteur"}
              </Button>
            </Stack>
          </Box>
        </Paper>
      </Box>
    </Box>
  );
}