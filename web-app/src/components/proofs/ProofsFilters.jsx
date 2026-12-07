import {
  Box,
  Button,
  FormControl,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import RestartAltIcon from "@mui/icons-material/RestartAlt";

const fieldSx = {
  width: "100%",
  "& .MuiInputBase-root": {
    height: 40,
    fontSize: "0.85rem",
    bgcolor: "#ffffff",
  },
  "& .MuiInputLabel-root": {
    fontSize: "0.82rem",
  },
};

const dateFieldSx = {
  width: "100%",
  "& .MuiInputBase-root": {
    height: 40,
    fontSize: "0.8rem",
    bgcolor: "#ffffff",
  },
  "& .MuiInputBase-input": {
    py: "8.5px",
    px: "12px",
    lineHeight: 1.3,
  },
  "& .MuiInputLabel-root": {
    fontSize: "0.82rem",
    bgcolor: "#ffffff",
    px: 0.5,
    transform: "translate(12px, -8px) scale(0.85)",
  },
  "& .MuiInputLabel-shrink": {
    transform: "translate(12px, -8px) scale(0.85)",
  },
};

export default function ProofsFilters({
  filters,
  onFilterChange,
  onReset,
  facteurs = [],
}) {
  const handleField = (key) => (e) => {
    onFilterChange({ ...filters, [key]: e.target.value });
  };

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2,
        mb: 2.5,
        bgcolor: "#ffffff",
        border: "1px solid #e2e8f0",
        borderRadius: "12px",
      }}
    >
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, 1fr)",
            md: "repeat(4, 1fr)",
          },
          columnGap: 1.75,
          rowGap: 2,
          alignItems: "center",
        }}
      >
        <TextField
          size="small"
          placeholder="Code envoi"
          sx={fieldSx}
          value={filters.codeEnvoi || ""}
          onChange={handleField("codeEnvoi")}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <SearchIcon
                  fontSize="small"
                  sx={{ color: filters.codeEnvoi ? "#1a237e" : "#94a3b8" }}
                />
              </InputAdornment>
            ),
          }}
        />

        <TextField
          size="small"
          placeholder="Destinataire"
          sx={fieldSx}
          value={filters.destinataire || ""}
          onChange={handleField("destinataire")}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <SearchIcon
                  fontSize="small"
                  sx={{ color: filters.destinataire ? "#1a237e" : "#94a3b8" }}
                />
              </InputAdornment>
            ),
          }}
        />

        <TextField
          size="small"
          placeholder="Téléphone"
          sx={fieldSx}
          value={filters.telephone || ""}
          onChange={handleField("telephone")}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <SearchIcon
                  fontSize="small"
                  sx={{ color: filters.telephone ? "#1a237e" : "#94a3b8" }}
                />
              </InputAdornment>
            ),
          }}
        />

        <FormControl size="small" sx={fieldSx}>
          <InputLabel id="filter-validation-label">Validation</InputLabel>
          <Select
            labelId="filter-validation-label"
            label="Validation"
            value={filters.statutValidation || "ALL"}
            onChange={handleField("statutValidation")}
          >
            <MenuItem value="ALL">Toutes validations</MenuItem>
            <MenuItem value="VALIDE">VALIDE</MenuItem>
            <MenuItem value="NON_VALIDE">NON_VALIDE</MenuItem>
          </Select>
        </FormControl>

        <FormControl size="small" sx={fieldSx}>
          <InputLabel id="filter-facteur-label">Facteur / Remise</InputLabel>
          <Select
            labelId="filter-facteur-label"
            label="Facteur / Remise"
            value={filters.facteurFilter || "ALL"}
            onChange={handleField("facteurFilter")}
          >
            <MenuItem value="ALL">Tous les modes</MenuItem>
            <MenuItem value="AGENCE">Retrait Agence (sans facteur)</MenuItem>
            {facteurs.map((f) => {
              const fullName =
                `${f.prenom || ""} ${f.nom || ""}`.trim() ||
                `Facteur #${f.facteur_id}`;
              return (
                <MenuItem key={f.facteur_id} value={String(f.facteur_id)}>
                  {fullName} {f.matricule ? `(${f.matricule})` : ""}
                </MenuItem>
              );
            })}
          </Select>
        </FormControl>

        <TextField
          size="small"
          type="date"
          label="Date livraison (du)"
          InputLabelProps={{ shrink: true }}
          sx={dateFieldSx}
          value={filters.dateFrom || ""}
          onChange={handleField("dateFrom")}
        />

        <TextField
          size="small"
          type="date"
          label="Date livraison (au)"
          InputLabelProps={{ shrink: true }}
          sx={dateFieldSx}
          value={filters.dateTo || ""}
          onChange={handleField("dateTo")}
        />

        <Stack direction="row" justifyContent="flex-end">
          <Button
            type="button"
            variant="outlined"
            size="small"
            startIcon={<RestartAltIcon />}
            onClick={onReset}
            sx={{
              textTransform: "none",
              height: 40,
              px: 2,
              borderColor: "#cbd5e1",
              color: "#334155",
              "&:hover": { borderColor: "#1a237e", bgcolor: "#f8fafc" },
            }}
          >
            Réinitialiser
          </Button>
        </Stack>
      </Box>
    </Paper>
  );
}