import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

export default function NewAgencyProofDialog({
  open,
  onClose,
  onSubmit,
  targetColis,
  codeSecretInput,
  onSecretChange,
  validationStatus,
  onValidationChange,
  submitting,
}) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <form onSubmit={onSubmit}>
        <DialogTitle sx={{ fontWeight: 700, color: "#10233f", pb: 0.5 }}>
          Preuve agence
        </DialogTitle>
        <DialogContent>
          {targetColis && (
            <Typography variant="body2" sx={{ color: "#475569", mb: 1.5 }}>
              <strong>{targetColis.code_envoi}</strong> — {targetColis.destinataire_nom}
            </Typography>
          )}
          <Stack spacing={2} sx={{ mt: 0.5 }}>
            <TextField
              label="Code secret client (vérification)"
              fullWidth
              size="small"
              value={codeSecretInput}
              onChange={(e) => onSecretChange(e.target.value)}
            />

            <FormControl fullWidth size="small">
              <InputLabel id="proof-validation-label">Statut de validation</InputLabel>
              <Select
                labelId="proof-validation-label"
                label="Statut de validation"
                value={validationStatus}
                onChange={(e) => onValidationChange(e.target.value)}
              >
                <MenuItem value="VALIDE">VALIDE</MenuItem>
                <MenuItem value="EN_ATTENTE">EN_ATTENTE</MenuItem>
                <MenuItem value="REJETE">REJETE</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose}>Annuler</Button>
          <Button
            type="submit"
            variant="contained"
            disabled={submitting || !targetColis}
            sx={{ bgcolor: "#07529a", "&:hover": { bgcolor: "#063f77" } }}
          >
            {submitting ? "Enregistrement..." : "Enregistrer et préparer le bon A4"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}