import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Alert,
  Box,
  Button,
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
  CircularProgress,
  Stack,
} from "@mui/material";

import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import InventoryOutlinedIcon from "@mui/icons-material/InventoryOutlined";
import { supabase } from "../lib/supabaseClient";
import { PreuveBadge } from "../components/StatusBadge";
import OrdersCards from "../components/OrdersCards";


function normalizeStatut(statut) {
  return String(statut || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "_");
}


export default function OrdersDashboard() {
  const [colisRows, setColisRows] = useState([]);
  const [facteursMap, setFacteursMap] = useState({});
  const [preuvesMap, setPreuvesMap] = useState({});
  const [photosCountMap, setPhotosCountMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [page, setPage] = useState(0);
  const rowsPerPage = 10;


  async function loadDashboardData() {
    setErrorMsg("");

    try {
      const [colisRes, facteursRes, preuvesRes, photosRes] =
        await Promise.all([
          supabase
            .from("colis")
            .select(
              "colis_id, code_envoi, code_secret_client, destinataire_nom, destinataire_telephone, adresse, statut, facteur_id, created_at"
            )
            .order("colis_id", { ascending: true }),

          supabase
            .from("facteurs")
            .select("facteur_id, matricule, nom, prenom"),

          supabase
            .from("preuves_livraison")
            .select(
              "preuve_id, colis_id, statut_validation, date_livraison"
            ),

          supabase
            .from("photos_preuve")
            .select("photo_id, preuve_id"),
        ]);

      if (colisRes.error) {
        setErrorMsg(colisRes.error.message);
        setLoading(false);
        return;
      }

      const fMap = {};

      if (!facteursRes.error && facteursRes.data) {
        for (const facteur of facteursRes.data) {
          fMap[facteur.facteur_id] = facteur;
        }
      }

      const pMap = {};

      if (!preuvesRes.error && preuvesRes.data) {
        for (const preuve of preuvesRes.data) {
          pMap[preuve.colis_id] = preuve;
        }
      }

      const countMap = {};

      if (!photosRes.error && photosRes.data) {
        for (const photo of photosRes.data) {
          if (photo.preuve_id != null) {
            countMap[photo.preuve_id] =
              (countMap[photo.preuve_id] || 0) + 1;
          }
        }
      }

      setColisRows(colisRes.data || []);
      setFacteursMap(fMap);
      setPreuvesMap(pMap);
      setPhotosCountMap(countMap);
    } catch (err) {
      setErrorMsg(err?.message || "Failed to fetch");
    } finally {
      setLoading(false);
    }
  }


  useEffect(() => {
    loadDashboardData();

    const channel = supabase
      .channel("orders-dashboard-schema-sync")

      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "colis",
        },
        () => {
          loadDashboardData();
        }
      )

      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "preuves_livraison",
        },
        () => {
          loadDashboardData();
        }
      )

      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "photos_preuve",
        },
        () => {
          loadDashboardData();
        }
      )

      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);


  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "350px",
          flexDirection: "column",
          gap: 2,
        }}
      >
        <CircularProgress sx={{ color: "#0755A6" }} />

        <Typography color="text.secondary">
          Chargement des colis...
        </Typography>
      </Box>
    );
  }


  const totalParcels = colisRows.length;

  const enCoursCount = colisRows.filter(
    (row) => normalizeStatut(row.statut) === "EN_COURS"
  ).length;

  const livreCount = colisRows.filter(
    (row) => normalizeStatut(row.statut) === "LIVRE"
  ).length;

  const paginatedRows = colisRows.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );


  return (
    <Box
      sx={{
        minHeight: "100%",
        bgcolor: "#F3F6FA",
        p: { xs: 1, sm: 1.5 },
      }}
    >

      {/* PAGE HEADER */}

      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, sm: 2.5 },
          mb: 3,
          borderRadius: "14px",
          bgcolor: "#ffffff",
          border: "1px solid #e5eaf1",
          borderTop: "4px solid #F58220",
        }}
      >
        <Stack
          direction="row"
          alignItems="center"
          spacing={1.5}
        >
          <Box
            sx={{
              width: 45,
              height: 45,
              borderRadius: "11px",
              bgcolor: "#EAF2FB",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <LocalShippingOutlinedIcon
              sx={{ fontSize: 27, color: "#0755A6" }}
            />
          </Box>

          <Box>
            <Typography
              sx={{
                fontSize: 21,
                fontWeight: 800,
                color: "#123B6D",
                letterSpacing: "-0.4px",
              }}
            >
              Gestion des colis
            </Typography>

            <Typography
              sx={{
                fontSize: 12.5,
                color: "#64748b",
                mt: 0.3,
              }}
            >
              Suivi et gestion des expéditions Amana
            </Typography>
          </Box>
        </Stack>
      </Paper>


      {errorMsg && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
          Erreur lors du chargement des colis : {errorMsg}
        </Alert>
      )}


      {/* STATISTICS CARDS */}

      <OrdersCards
        totalParcels={totalParcels}
        enCoursCount={enCoursCount}
        livreCount={livreCount}
      />


      {/* TABLE CONTAINER */}

      <Paper
        elevation={0}
        sx={{
          borderRadius: "14px",
          overflow: "hidden",
          bgcolor: "#ffffff",
          border: "1px solid #e2e8f0",
          boxShadow: "0 3px 12px rgba(15, 40, 75, 0.04)",
        }}
      >

        {/* TABLE TITLE */}

        <Box
          sx={{
            px: 2.5,
            py: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 1,
            borderBottom: "1px solid #e8edf3",
          }}
        >
          <Stack direction="row" spacing={1} alignItems="center">

            <InventoryOutlinedIcon
              sx={{ color: "#0755A6", fontSize: 22 }}
            />

            <Typography
              sx={{
                fontSize: 15,
                fontWeight: 700,
                color: "#123B6D",
              }}
            >
              Liste des expéditions
            </Typography>

          </Stack>

          <Chip
            label={`${totalParcels} colis enregistrés`}
            size="small"
            sx={{
              bgcolor: "#EAF2FB",
              color: "#0755A6",
              fontWeight: 700,
              borderRadius: "6px",
            }}
          />
        </Box>


        {/* TABLE */}

        <TableContainer sx={{ overflowX: "auto" }}>

          <Table
            size="medium"
            sx={{ minWidth: 950 }}
          >

            <TableHead>
              <TableRow
                sx={{
                  bgcolor: "#123B6D",

                  "& th": {
                    color: "#ffffff",
                    fontWeight: 700,
                    fontSize: 12,
                    letterSpacing: "0.25px",
                    whiteSpace: "nowrap",
                    py: 2,
                    borderBottom: "none",
                  },
                }}
              >
                <TableCell>CODE D'ENVOI</TableCell>
                <TableCell>DESTINATAIRE</TableCell>
                <TableCell>TÉLÉPHONE</TableCell>
                <TableCell>ADRESSE</TableCell>
                <TableCell>STATUT</TableCell>
                <TableCell>FACTEUR</TableCell>
                <TableCell>PREUVE</TableCell>
                <TableCell align="center">ACTIONS</TableCell>
              </TableRow>
            </TableHead>


            <TableBody>

              {paginatedRows.length === 0 ? (

                <TableRow>
                  <TableCell
                    colSpan={8}
                    align="center"
                    sx={{ py: 6 }}
                  >
                    <InventoryOutlinedIcon
                      sx={{
                        fontSize: 42,
                        color: "#cbd5e1",
                        mb: 1,
                      }}
                    />

                    <Typography
                      sx={{
                        color: "#64748b",
                        fontSize: 14,
                      }}
                    >
                      Aucun colis enregistré pour le moment.
                    </Typography>
                  </TableCell>
                </TableRow>

              ) : (

                paginatedRows.map((row) => {

                  const normalizedStatus = normalizeStatut(
                    row.statut
                  );

                  const isDelivered = normalizedStatus === "LIVRE";
                  const isInProgress = normalizedStatus === "EN_COURS";

                  const statusColor = isDelivered
                    ? "#16834A"
                    : isInProgress
                      ? "#D97706"
                      : "#64748b";

                  const statusBackground = isDelivered
                    ? "#E6F5EC"
                    : isInProgress
                      ? "#FFF3E0"
                      : "#F1F5F9";

                  const facteur = row.facteur_id
                    ? facteursMap[row.facteur_id]
                    : null;

                  const preuve = preuvesMap[row.colis_id] || null;

                  const photoCount = preuve
                    ? photosCountMap[preuve.preuve_id] || 0
                    : 0;


                  return (

                    <TableRow
                      key={row.colis_id}
                      hover
                      sx={{
                        transition: "background-color 0.2s",

                        "&:hover": {
                          bgcolor: "#F4F8FD !important",
                        },

                        "& td": {
                          borderBottom: "1px solid #edf0f4",
                          py: 1.8,
                          fontSize: 13,
                          color: "#334155",
                        },

                        "&:last-child td": {
                          borderBottom: "none",
                        },
                      }}
                    >

                      <TableCell>
                        <Typography
                          sx={{
                            fontWeight: 800,
                            color: "#0755A6",
                            fontSize: 13,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {row.code_envoi}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography
                          sx={{
                            fontWeight: 600,
                            color: "#1e293b",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {row.destinataire_nom || "-"}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        {row.destinataire_telephone || "-"}
                      </TableCell>

                      <TableCell
                        sx={{
                          minWidth: 150,
                          maxWidth: 220,
                        }}
                      >
                        {row.adresse || "-"}
                      </TableCell>


                      {/* STATUT */}

                      <TableCell>
                        <Chip
                          label={row.statut || "Inconnu"}
                          size="small"
                          sx={{
                            bgcolor: statusBackground,
                            color: statusColor,
                            fontWeight: 700,
                            fontSize: 11.5,
                            borderRadius: "6px",
                            minWidth: 75,
                          }}
                        />
                      </TableCell>


                      {/* FACTEUR */}

                      <TableCell>
                        <Typography
                          sx={{
                            fontSize: 13,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {facteur
                            ? `${facteur.prenom || ""} ${facteur.nom || ""}`.trim() ||
                              `#${row.facteur_id}`
                            : row.facteur_id
                              ? `#${row.facteur_id}`
                              : "Agence"}
                        </Typography>
                      </TableCell>


                      {/* PREUVE */}

                      <TableCell>
                        <PreuveBadge
                          preuve={preuve?.statut_validation}
                          hasProof={photoCount > 0}
                        />
                      </TableCell>


                      {/* ACTIONS */}

                      <TableCell align="center">
                        <Button
                          component={Link}
                          to={`/orders/${row.colis_id}`}
                          size="small"
                          variant="contained"
                          sx={{
                            bgcolor: "#0755A6",
                            color: "#ffffff",
                            textTransform: "none",
                            fontWeight: 600,
                            fontSize: 12,
                            px: 2,
                            py: 0.8,
                            borderRadius: "7px",
                            boxShadow: "none",

                            "&:hover": {
                              bgcolor: "#123B6D",
                              boxShadow: "0 3px 8px rgba(7,85,166,0.2)",
                            },
                          }}
                        >
                          Consulter
                        </Button>
                      </TableCell>

                    </TableRow>
                  );
                })
              )}

            </TableBody>

          </Table>

        </TableContainer>

        <TablePagination
          component="div"
          count={colisRows.length}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          rowsPerPageOptions={[10]}
          labelDisplayedRows={({ from, to, count }) =>
            `${from}–${to} sur ${count}`
          }
          sx={{
            borderTop: "1px solid #edf0f4",
            color: "#64748b",
            fontSize: 13,
          }}
        />

      </Paper>

    </Box>
  );
}