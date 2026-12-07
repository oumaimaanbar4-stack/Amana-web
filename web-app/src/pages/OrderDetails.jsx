import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  Alert,
  Box,
  Button,
  Chip,
  Container,
  Divider,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import PersonOutlineIcon from "@mui/icons-material/Person";
import QrCode2OutlinedIcon from "@mui/icons-material/QrCode2Outlined";
import FactCheckOutlinedIcon from "@mui/icons-material/FactCheckOutlined";

import { supabase } from "../lib/supabaseClient";
import QrCodeGenerator from "../components/QrCodeGenerator";
import ProofGallery from "../components/ProofGallery";
import StatusBadge, { PreuveBadge } from "../components/StatusBadge";

function InlineField({ label, value }) {
  return (
    <Typography
      sx={{
        fontSize: 13,
        color: "#0f172a",
        lineHeight: 1.65,
        wordBreak: "break-word",
      }}
    >
      <Box component="span" sx={{ fontWeight: 700 }}>
        {label}:
      </Box>{" "}
      {value}
    </Typography>
  );
}

export default function OrderDetails() {
  const { colisId } = useParams();

  const [colis, setColis] = useState(null);
  const [, setPreuve] = useState(null);
  const [photoCount, setPhotoCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    async function loadOrder() {
      if (!colisId) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("colis")
        .select(
          "colis_id, code_envoi, code_secret_client, destinataire_nom, destinataire_telephone, adresse, statut, facteur_id, created_at"
        )
        .eq("colis_id", colisId)
        .single();

      if (error) {
        setErrorMsg(error.message);
      } else {
        setColis(data);
      }

      setLoading(false);
    }

    loadOrder();
  }, [colisId]);

  const handleProofLoaded = useCallback((payload) => {
    if (!payload) {
      setPreuve(null);
      setPhotoCount(0);
      return;
    }

    if ("proof" in payload || "photoCount" in payload || "photos" in payload) {
      setPreuve(payload.proof ?? null);
      const count =
        typeof payload.photoCount === "number"
          ? payload.photoCount
          : Array.isArray(payload.photos)
            ? payload.photos.length
            : 0;
      setPhotoCount(count);
    } else {
      setPreuve(payload);
    }
  }, []);

  if (loading) {
    return (
      <Container maxWidth="xl" sx={{ py: 5 }}>
        <Typography color="text.secondary">
          Chargement des détails du colis...
        </Typography>
      </Container>
    );
  }

  if (errorMsg) {
    return (
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Alert severity="error">
          Erreur lors du chargement : {errorMsg}
        </Alert>
      </Container>
    );
  }

  if (!colis) {
    return (
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Alert severity="warning">
          Aucun colis trouvé.
        </Alert>
      </Container>
    );
  }

  const hasProof = photoCount > 0;

  return (
    <Box
      sx={{
        minHeight: "100%",
        bgcolor: "#F3F6FA",
        py: 2.5,
        px: { xs: 1, sm: 2, md: 3 },
      }}
    >
      <Container maxWidth="xl" disableGutters>
        {/* BACK BUTTON */}
        <Button
          component={Link}
          to="/orders"
          startIcon={<ArrowBackIcon />}
          sx={{
            mb: 2.5,
            color: "#0755A6",
            fontWeight: 700,
            fontSize: 13,
            textTransform: "none",
            "&:hover": {
              bgcolor: "#EAF2FB",
            },
          }}
        >
          Retour à la liste des colis
        </Button>

        {/* PAGE HEADER */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, sm: 2.5 },
            mb: 2.5,
            borderRadius: "13px",
            bgcolor: "#ffffff",
            border: "1px solid #e2e8f0",
            borderTop: "3px solid #F58220",
          }}
        >
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            flexWrap="wrap"
            gap={2}
          >
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: "10px",
                  bgcolor: "#EAF2FB",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <LocalShippingOutlinedIcon
                  sx={{ fontSize: 25, color: "#0755A6" }}
                />
              </Box>

              <Box>
                <Typography
                  sx={{
                    fontSize: 19,
                    fontWeight: 800,
                    color: "#123B6D",
                    letterSpacing: "-0.3px",
                  }}
                >
                  Détails du colis
                </Typography>

                <Typography
                  sx={{
                    fontSize: 12,
                    color: "#64748b",
                    mt: 0.3,
                  }}
                >
                  Informations relatives à l'expédition
                </Typography>
              </Box>
            </Stack>

            <Stack direction="row" alignItems="center" spacing={1}>
              <PreuveBadge hasProof={hasProof} />

              <Chip
                label={colis.code_envoi || "Sans code"}
                sx={{
                  bgcolor: "#EAF2FB",
                  color: "#0755A6",
                  fontWeight: 800,
                  fontSize: 12,
                  borderRadius: "6px",
                }}
              />
            </Stack>
          </Stack>
        </Paper>

        {/* HORIZONTAL CONTENT */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              md: "minmax(300px, 0.95fr) minmax(0, 1.55fr)",
            },
            gap: 2,
            alignItems: "start",
          }}
        >
          {/* LEFT SIDE - INFORMATIONS DU DESTINATAIRE */}
          <Paper
            elevation={0}
            sx={{
              borderRadius: "13px",
              overflow: "hidden",
              bgcolor: "#ffffff",
              border: "1px solid #dfe7f0",
            }}
          >
            {/* SECTION TITLE */}
            <Box
              sx={{
                px: 2,
                py: 1.8,
                display: "flex",
                alignItems: "center",
                gap: 1,
                borderBottom: "1px solid #e5eaf1",
              }}
            >
              <PersonOutlineIcon
                sx={{ color: "#0755A6", fontSize: 21 }}
              />

              <Box>
                <Typography
                  sx={{
                    fontSize: 14,
                    fontWeight: 800,
                    color: "#123B6D",
                  }}
                >
                  Informations du destinataire
                </Typography>
                <Typography
                  sx={{
                    fontSize: 11,
                    color: "#64748b",
                  }}
                >
                  Coordonnées, suivi et code d'identification
                </Typography>
              </Box>
            </Box>

            <Box sx={{ p: 2 }}>
              {/* CODE ENVOI SUMMARY BLOCK */}
              <Box
                sx={{
                  bgcolor: "#F8FAFC",
                  border: "1px solid #E2E8F0",
                  borderRadius: "9px",
                  px: 1.75,
                  py: 1.35,
                  mb: 1.75,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 1,
                }}
              >
                <Box>
                  <Typography
                    sx={{
                      fontSize: 10.5,
                      color: "#64748b",
                      fontWeight: 700,
                      letterSpacing: "0.3px",
                    }}
                  >
                    code_envoi
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: 15,
                      fontWeight: 800,
                      color: "#0755A6",
                    }}
                  >
                    {colis.code_envoi || "—"}
                  </Typography>
                </Box>

                <StatusBadge value={colis.statut} />
              </Box>

              {/* INLINE METADATA LINES */}
              <Stack spacing={0.5}>
                <InlineField
                  label="destinataire_nom"
                  value={colis.destinataire_nom || "Non renseigné"}
                />
                <InlineField
                  label="destinataire_telephone"
                  value={colis.destinataire_telephone || "Non renseigné"}
                />
                <InlineField
                  label="adresse"
                  value={colis.adresse || "Non renseignée"}
                />
                <InlineField
                  label="colis_id"
                  value={colis.colis_id}
                />
                <InlineField
                  label="facteur_id"
                  value={colis.facteur_id ?? "Agence"}
                />
              </Stack>

              <Divider sx={{ my: 2 }} />

              {/* QR CODE */}
              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
                sx={{ mb: 1.2 }}
              >
                <QrCode2OutlinedIcon
                  sx={{ color: "#0755A6", fontSize: 20 }}
                />

                <Typography
                  sx={{
                    fontSize: 13,
                    fontWeight: 800,
                    color: "#123B6D",
                  }}
                >
                  Code QR du colis
                </Typography>
              </Stack>

              <Box
                sx={{
                  bgcolor: "#F7F9FC",
                  border: "1px solid #E2E8F0",
                  borderRadius: "9px",
                  p: 1.5,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <QrCodeGenerator
                  colis_id={colis.colis_id}
                  code_envoi={colis.code_envoi}
                />
              </Box>
            </Box>
          </Paper>

          {/* RIGHT SIDE - PROOF OF DELIVERY */}
          <Paper
            elevation={0}
            sx={{
              borderRadius: "13px",
              overflow: "hidden",
              bgcolor: "#ffffff",
              border: "1px solid #dfe7f0",
              minWidth: 0,
            }}
          >
            {/* SECTION TITLE */}
            <Box
              sx={{
                px: 2,
                py: 1.8,
                display: "flex",
                alignItems: "center",
                gap: 1,
                borderBottom: "1px solid #e5eaf1",
              }}
            >
              <FactCheckOutlinedIcon
                sx={{ color: "#0755A6", fontSize: 21 }}
              />

              <Box>
                <Typography
                  sx={{
                    fontSize: 14,
                    fontWeight: 800,
                    color: "#123B6D",
                  }}
                >
                  Preuves de livraison
                </Typography>

                <Typography
                  sx={{
                    fontSize: 11,
                    color: "#64748b",
                  }}
                >
                  Validation et justificatifs photographiques
                </Typography>
              </Box>
            </Box>

            {/* KEEP ORIGINAL PROOF GALLERY */}
            <Box
              sx={{
                p: { xs: 1.5, sm: 2 },
                minWidth: 0,
                "& img": {
                  maxWidth: "100%",
                  objectFit: "contain",
                },
              }}
            >
              <ProofGallery
                colis_id={colis.colis_id}
                onProofLoaded={handleProofLoaded}
              />
            </Box>
          </Paper>
        </Box>
      </Container>
    </Box>
  );
}