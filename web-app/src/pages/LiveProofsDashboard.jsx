import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  CircularProgress,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import { supabase } from "../lib/supabaseClient";
import ProofsFilters from "../components/proofs/ProofsFilters";
import ProofsTable from "../components/proofs/ProofsTable";
import NewAgencyProofDialog from "../components/proofs/NewAgencyProofDialog";
import AgencyProofDialog from "../components/proofs/AgencyProofDialog";
import "../components/proofs/agency-proof.css";

const INITIAL_FILTERS = {
  codeEnvoi: "",
  destinataire: "",
  telephone: "",
  statutValidation: "ALL",
  facteurFilter: "ALL",
  dateFrom: "",
  dateTo: "",
};

export default function LiveProofsDashboard() {
  const [colisRows, setColisRows] = useState([]);
  const [preuvesByColisId, setPreuvesByColisId] = useState({});
  const [colisMap, setColisMap] = useState({});
  const [facteursMap, setFacteursMap] = useState({});

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [filters, setFilters] = useState(INITIAL_FILTERS);

  const [openAddModal, setOpenAddModal] = useState(false);
  const [targetColis, setTargetColis] = useState(null);
  const [targetProof, setTargetProof] = useState(null);

  const [codeSecretInput, setCodeSecretInput] = useState("");
  const [statutValidationInput, setStatutValidationInput] =
    useState("VALIDE");

  const [submitting, setSubmitting] = useState(false);
  const [printableProof, setPrintableProof] = useState(null);

  // LOAD DATA
  const loadProofsData = useCallback(async () => {
    setErrorMsg("");

    const [preuvesRes, colisRes, facteursRes] = await Promise.all([
      supabase
        .from("preuves_livraison")
        .select(
          "preuve_id, colis_id, date_livraison, date_limite_modification, statut_validation"
        )
        .order("preuve_id", { ascending: false }),

      supabase
        .from("colis")
        .select(
          "colis_id, code_envoi, code_secret_client, destinataire_nom, destinataire_telephone, adresse, statut, facteur_id"
        )
        .order("colis_id", { ascending: false }),

      supabase
        .from("facteurs")
        .select("facteur_id, matricule, nom, prenom, telephone"),
    ]);

    if (colisRes.error) {
      setErrorMsg(colisRes.error.message);
      setLoading(false);
      return;
    }

    const proofRows = preuvesRes.data || [];
    const cRows = colisRes.data || [];
    const factorRows = facteursRes.data || [];

    const proofMap = {};

    for (const proof of proofRows) {
      if (!proofMap[proof.colis_id]) {
        proofMap[proof.colis_id] = proof;
      }
    }

    setColisRows(cRows);
    setPreuvesByColisId(proofMap);

    setColisMap(
      Object.fromEntries(cRows.map((colis) => [colis.colis_id, colis]))
    );

    setFacteursMap(
      Object.fromEntries(
        factorRows.map((facteur) => [facteur.facteur_id, facteur])
      )
    );

    setLoading(false);
  }, []);

  useEffect(() => {
    loadProofsData();

    const channel = supabase
      .channel("live-proofs-dashboard-sync")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "preuves_livraison",
        },
        loadProofsData
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "colis",
        },
        loadProofsData
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadProofsData]);

  function openAgencyProofForColis(colis, existingProof = null) {
    setErrorMsg("");
    setSuccessMsg("");

    setTargetColis(colis);
    setTargetProof(existingProof);

    setCodeSecretInput("");

    setStatutValidationInput(
      existingProof?.statut_validation &&
        existingProof.statut_validation !== "VALIDE"
        ? existingProof.statut_validation
        : "VALIDE"
    );

    setOpenAddModal(true);
  }

  const combinedRows = useMemo(() => {
    return colisRows.map((colis) => ({
      colis_id: colis.colis_id,
      colis,
      proof: preuvesByColisId[colis.colis_id] || null,
    }));
  }, [colisRows, preuvesByColisId]);

  const filteredRows = useMemo(() => {
    const codeQuery = (filters.codeEnvoi || "").trim().toLowerCase();
    const destQuery = (filters.destinataire || "").trim().toLowerCase();
    const telQuery = (filters.telephone || "").trim().toLowerCase();

    return combinedRows.filter(({ colis: colisInfo, proof }) => {
      if (codeQuery) {
        const codeVal = (colisInfo?.code_envoi || "").toLowerCase();

        const idVal = String(
          proof?.preuve_id || colisInfo?.colis_id || ""
        ).toLowerCase();

        if (!codeVal.includes(codeQuery) && !idVal.includes(codeQuery)) {
          return false;
        }
      }

      if (destQuery) {
        const destVal = (colisInfo?.destinataire_nom || "").toLowerCase();

        if (!destVal.includes(destQuery)) {
          return false;
        }
      }

      if (telQuery) {
        const telVal = (
          colisInfo?.destinataire_telephone || ""
        ).toLowerCase();

        if (!telVal.includes(telQuery)) {
          return false;
        }
      }

      if (filters.statutValidation && filters.statutValidation !== "ALL") {
        const currentStatus = proof?.statut_validation || "NON_VALIDE";

        if (currentStatus !== filters.statutValidation) {
          return false;
        }
      }

      if (filters.facteurFilter && filters.facteurFilter !== "ALL") {
        if (filters.facteurFilter === "AGENCE") {
          if (colisInfo?.facteur_id) return false;
        } else if (
          String(colisInfo?.facteur_id || "") !== filters.facteurFilter
        ) {
          return false;
        }
      }

      if (filters.dateFrom || filters.dateTo) {
        if (!proof?.date_livraison) return false;

        const proofDate = new Date(proof.date_livraison);

        if (Number.isNaN(proofDate.getTime())) return false;

        if (filters.dateFrom) {
          const start = new Date(`${filters.dateFrom}T00:00:00`);

          if (proofDate < start) return false;
        }

        if (filters.dateTo) {
          const end = new Date(`${filters.dateTo}T23:59:59.999`);

          if (proofDate > end) return false;
        }
      }

      return true;
    });
  }, [combinedRows, filters]);

  async function handleCreateAgencyProof(event) {
    event.preventDefault();

    setErrorMsg("");
    setSuccessMsg("");

    if (!targetColis) {
      setErrorMsg("Aucun colis sélectionné.");
      return;
    }

    const expectedSecret =
      targetColis.code_secret_client == null
        ? ""
        : String(targetColis.code_secret_client).trim();

    if (expectedSecret && codeSecretInput.trim() !== expectedSecret) {
      setErrorMsg("Le code secret client ne correspond pas à ce colis.");
      return;
    }

    setSubmitting(true);

    const nowIso = new Date().toISOString();

    const limitIso = new Date(
      Date.now() + 24 * 60 * 60 * 1000
    ).toISOString();

    let savedProof = null;

    if (targetProof?.preuve_id) {
      const { data: updatedProof, error: updateError } = await supabase
        .from("preuves_livraison")
        .update({
          statut_validation: statutValidationInput,
          date_livraison: targetProof.date_livraison || nowIso,
          date_limite_modification:
            targetProof.date_limite_modification || limitIso,
        })
        .eq("preuve_id", targetProof.preuve_id)
        .select(
          "preuve_id, colis_id, date_livraison, date_limite_modification, statut_validation"
        )
        .single();

      if (updateError) {
        setSubmitting(false);
        setErrorMsg(`Erreur mise à jour preuve : ${updateError.message}`);
        return;
      }

      savedProof = updatedProof;
    } else {
      const { data: insertedProof, error: proofError } = await supabase
        .from("preuves_livraison")
        .insert([
          {
            colis_id: targetColis.colis_id,
            date_livraison: nowIso,
            date_limite_modification: limitIso,
            statut_validation: statutValidationInput,
          },
        ])
        .select(
          "preuve_id, colis_id, date_livraison, date_limite_modification, statut_validation"
        )
        .single();

      if (proofError) {
        setSubmitting(false);
        setErrorMsg(`Erreur création preuve : ${proofError.message}`);
        return;
      }

      savedProof = insertedProof;
    }

    const nextColisStatut =
      statutValidationInput === "VALIDE"
        ? "Livré"
        : targetColis.statut || "EN_COURS";

    const { error: colisError } = await supabase
      .from("colis")
      .update({ statut: nextColisStatut })
      .eq("colis_id", targetColis.colis_id);

    setSubmitting(false);

    if (colisError) {
      setErrorMsg(
        `Preuve enregistrée, mais statut colis non mis à jour : ${colisError.message}`
      );
      return;
    }

    const facteurInfo = targetColis.facteur_id
      ? facteursMap[targetColis.facteur_id] || null
      : null;

    setSuccessMsg(
      `Preuve #${savedProof.preuve_id} enregistrée (${statutValidationInput}) pour ${targetColis.code_envoi}.`
    );

    setCodeSecretInput("");
    setStatutValidationInput("VALIDE");
    setTargetColis(null);
    setTargetProof(null);
    setOpenAddModal(false);

    setPrintableProof({
      proof: savedProof,
      colis: {
        ...targetColis,
        statut: nextColisStatut,
      },
      facteur: facteurInfo,
    });

    await loadProofsData();
  }

  function handleOpenPrintableReceipt(proofRow, colisOverride = null) {
    const colisInfo = colisOverride || colisMap[proofRow.colis_id] || null;

    const facteurInfo = colisInfo?.facteur_id
      ? facteursMap[colisInfo.facteur_id] || null
      : null;

    setPrintableProof({
      proof: proofRow,
      colis: colisInfo,
      facteur: facteurInfo,
    });
  }

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: "350px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          gap: 2,
        }}
      >
        <CircularProgress sx={{ color: "#0755A6" }} />

        <Typography color="text.secondary">
          Chargement des preuves...
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: "100%",
        bgcolor: "#F3F6FA",
        p: { xs: 1, sm: 1.5 },
      }}
    >
      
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
        <Stack direction="row" alignItems="center" spacing={1.5}>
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
            <VerifiedUserOutlinedIcon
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
              Preuves et Modifications
            </Typography>

            <Typography
              sx={{
                fontSize: 12.5,
                color: "#64748b",
                mt: 0.3,
              }}
            >
              Suivi, validation et gestion des preuves de livraison
            </Typography>
          </Box>
        </Stack>
      </Paper>

      {errorMsg && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
          {errorMsg}
        </Alert>
      )}

      {successMsg && (
        <Alert severity="success" sx={{ mb: 2, borderRadius: 2 }}>
          {successMsg}
        </Alert>
      )}

      <ProofsFilters
        filters={filters}
        onFilterChange={setFilters}
        onReset={() => setFilters(INITIAL_FILTERS)}
        facteurs={Object.values(facteursMap)}
      />

      <ProofsTable
        rows={filteredRows}
        colisMap={colisMap}
        facteursMap={facteursMap}
        onOpenAgencyProof={openAgencyProofForColis}
        onPrint={handleOpenPrintableReceipt}
      />

      <NewAgencyProofDialog
        open={openAddModal}
        onClose={() => setOpenAddModal(false)}
        onSubmit={handleCreateAgencyProof}
        targetColis={targetColis}
        codeSecretInput={codeSecretInput}
        onSecretChange={setCodeSecretInput}
        validationStatus={statutValidationInput}
        onValidationChange={setStatutValidationInput}
        submitting={submitting}
      />

      <AgencyProofDialog
        printableProof={printableProof}
        onClose={() => setPrintableProof(null)}
      />
    </Box>
  );
}