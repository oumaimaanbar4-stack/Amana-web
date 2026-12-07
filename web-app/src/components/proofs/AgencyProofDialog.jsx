import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from "@mui/material";
import Print from "@mui/icons-material/Print";
import AgencyProofA4 from "./AgencyProofA4";

export default function AgencyProofDialog({ printableProof, onClose }) {
  return (
    <Dialog open={Boolean(printableProof)} onClose={onClose}
      fullWidth maxWidth="lg" className="agency-proof-dialog">
      <DialogTitle className="no-print" sx={{ fontWeight: 700, color: "#10233f" }}>
        Aperçu du bon de remise — Format A4
      </DialogTitle>
      <DialogContent className="agency-proof-preview">
        <AgencyProofA4 printableProof={printableProof} />
      </DialogContent>
      <DialogActions className="no-print" sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose}>Fermer</Button>
        <Button variant="contained" startIcon={<Print />} onClick={() => window.print()}
          sx={{ textTransform: "none", bgcolor: "#102d72", "&:hover": { bgcolor: "#0b2055" } }}>
          Imprimer le bon A4
        </Button>
      </DialogActions>
    </Dialog>
  );
}
