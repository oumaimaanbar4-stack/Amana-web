import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Box,
  Button,
  Chip,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
} from "@mui/material";

import PrintOutlinedIcon from "@mui/icons-material/PrintOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import FactCheckOutlinedIcon from "@mui/icons-material/FactCheckOutlined";

function getFactorName(factor) {
  if (!factor) return "";

  return (
    `${factor.prenom || ""} ${factor.nom || ""}`.trim() ||
    `Facteur #${factor.facteur_id}`
  );
}

export default function ProofsTable({
  rows,
  colisMap,
  facteursMap,
  onOpenAgencyProof,
  onPrint,
}) {
  const [page, setPage] = useState(0);
  const rowsPerPage = 10;

  useEffect(() => {
    const maxPage = Math.max(0, Math.ceil(rows.length / rowsPerPage) - 1);
    if (page > maxPage) {
      setPage(0);
    }
  }, [rows.length, page]);

  const paginatedRows = rows.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  return (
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
          <FactCheckOutlinedIcon
            sx={{ color: "#0755A6", fontSize: 22 }}
          />

          <Typography
            sx={{
              fontSize: 15,
              fontWeight: 700,
              color: "#123B6D",
            }}
          >
            Liste des preuves de livraison
          </Typography>
        </Stack>

        <Chip
          label={`${rows.length} résultat${rows.length !== 1 ? "s" : ""}`}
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
        <Table size="medium" sx={{ minWidth: 950 }}>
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
              <TableCell>N° PREUVE</TableCell>
              <TableCell>CODE D'ENVOI</TableCell>
              <TableCell>DESTINATAIRE</TableCell>
              <TableCell>FACTEUR / REMISE</TableCell>
              <TableCell>DATE DE REMISE</TableCell>
              <TableCell>VALIDATION</TableCell>
              <TableCell align="center">ACTIONS</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {paginatedRows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                  <Box>
                    <FactCheckOutlinedIcon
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
                      Aucune preuve trouvée.
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : (
              paginatedRows.map((item) => {
                const colis = colisMap[item.colis_id] || null;
                const proof = item.proof || null;

                const factor = colis?.facteur_id
                  ? facteursMap[colis.facteur_id] || null
                  : null;

                const status =
                  proof?.statut_validation || "NON_VALIDE";

                const isValide =
                  String(status).trim().toUpperCase() === "VALIDE";

                const isRejected =
                  String(status).trim().toUpperCase() === "REJETE";

                const statusColor = isValide
                  ? "#16834A"
                  : isRejected
                    ? "#DC2626"
                    : "#D97706";

                const statusBackground = isValide
                  ? "#E6F5EC"
                  : isRejected
                    ? "#FEE2E2"
                    : "#FFF3E0";

                const factorName = getFactorName(factor);

                return (
                  <TableRow
                    key={colis?.colis_id || item.colis_id}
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
                    {/* PROOF NUMBER */}
                    <TableCell>
                      <Typography
                        sx={{
                          fontWeight: 700,
                          color: "#334155",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {proof ? `#${proof.preuve_id}` : "—"}
                      </Typography>
                    </TableCell>

                    {/* SHIPPING CODE */}
                    <TableCell>
                      <Typography
                        sx={{
                          fontWeight: 800,
                          color: "#0755A6",
                          fontSize: 13,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {colis?.code_envoi ||
                          `Colis #${item.colis_id}`}
                      </Typography>
                    </TableCell>

                    {/* RECIPIENT */}
                    <TableCell>
                      <Typography
                        sx={{
                          fontWeight: 600,
                          color: "#1e293b",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {colis?.destinataire_nom || "—"}
                      </Typography>
                    </TableCell>

                    {/* FACTOR */}
                    <TableCell>
                      {factor ? (
                        <Link
                          className="proof-table-link"
                          to={`/facteurs?facteurId=${factor.facteur_id}`}
                        >
                          {factorName}
                        </Link>
                      ) : colis?.facteur_id ? (
                        <Link
                          className="proof-table-link"
                          to={`/facteurs?facteurId=${colis.facteur_id}`}
                        >
                          Facteur #{colis.facteur_id}
                        </Link>
                      ) : (
                        <Typography
                          sx={{ fontSize: 13, color: "#334155" }}
                        >
                          Retrait en agence
                        </Typography>
                      )}
                    </TableCell>

                    {/* DELIVERY DATE */}
                    <TableCell sx={{ whiteSpace: "nowrap" }}>
                      {proof?.date_livraison
                        ? new Date(
                            proof.date_livraison
                          ).toLocaleString("fr-FR")
                        : "—"}
                    </TableCell>

                    {/* VALIDATION */}
                    <TableCell>
                      <Chip
                        label={status}
                        size="small"
                        sx={{
                          bgcolor: statusBackground,
                          color: statusColor,
                          fontWeight: 700,
                          fontSize: 11.5,
                          borderRadius: "6px",
                          minWidth: 85,
                        }}
                      />
                    </TableCell>

                    {/* ACTIONS */}
                    <TableCell align="center">
                      <Stack
                        direction="row"
                        spacing={1}
                        justifyContent="center"
                        alignItems="center"
                        sx={{ minWidth: 260 }}
                      >
                        {!isValide && colis && (
                          <Button
                            size="small"
                            variant="contained"
                            startIcon={<VerifiedUserOutlinedIcon />}
                            onClick={() =>
                              onOpenAgencyProof(colis, proof)
                            }
                            sx={{
                              bgcolor: "#F58220",
                              color: "#ffffff",
                              textTransform: "none",
                              fontWeight: 600,
                              fontSize: 12,
                              px: 1.5,
                              borderRadius: "7px",
                              boxShadow: "none",
                              whiteSpace: "nowrap",

                              "&:hover": {
                                bgcolor: "#E56F0A",
                                boxShadow: "none",
                              },
                            }}
                          >
                            Preuve agence
                          </Button>
                        )}

                        {proof && (
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<PrintOutlinedIcon />}
                            onClick={() => onPrint(proof, colis)}
                            sx={{
                              color: "#0755A6",
                              borderColor: "#93BCE8",
                              textTransform: "none",
                              fontSize: 12,
                              borderRadius: "7px",
                              whiteSpace: "nowrap",

                              "&:hover": {
                                borderColor: "#0755A6",
                                bgcolor: "#EAF2FB",
                              },
                            }}
                          >
                            Bon A4
                          </Button>
                        )}

                        {colis && (
                          <Button
                            component={Link}
                            to={`/orders/${colis.colis_id}`}
                            size="small"
                            variant="contained"
                            startIcon={<VisibilityOutlinedIcon />}
                            sx={{
                              bgcolor: "#0755A6",
                              color: "#ffffff",
                              textTransform: "none",
                              fontWeight: 600,
                              fontSize: 12,
                              px: 1.5,
                              borderRadius: "7px",
                              boxShadow: "none",
                              whiteSpace: "nowrap",

                              "&:hover": {
                                bgcolor: "#123B6D",
                                boxShadow:
                                  "0 3px 8px rgba(7,85,166,0.2)",
                              },
                            }}
                          >
                            Détails
                          </Button>
                        )}
                      </Stack>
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
        count={rows.length}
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
  );
}