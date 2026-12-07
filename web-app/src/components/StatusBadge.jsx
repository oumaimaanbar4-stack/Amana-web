import { Box, Chip } from "@mui/material";

export default function StatusBadge({ value }) {
  const normalized = String(value || "").trim().toUpperCase();

  let color = "default";
  if (normalized === "LIVRE" || normalized === "VALIDE") {
    color = "success";
  } else if (normalized === "EN_COURS" || normalized === "EN_ATTENTE") {
    color = "warning";
  } else if (normalized === "REJETE") {
    color = "error";
  }

  return (
    <Chip
      label={value || "UNKNOWN"}
      color={color}
      size="small"
      sx={{ fontWeight: 700 }}
    />
  );
}

export function PreuveBadge({ hasProof = false }) {
  const isScanned = Boolean(hasProof);

  return (
    <Box
      component="span"
      sx={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        px: 1.5,
        py: 0.4,
        borderRadius: "999px",
        fontSize: "0.78rem",
        fontWeight: 700,
        lineHeight: 1.2,
        whiteSpace: "nowrap",
        bgcolor: isScanned ? "#dcfce7" : "#fee2e2",
        color: isScanned ? "#15803d" : "#b91c1c",
        border: `1px solid ${isScanned ? "#86efac" : "#fca5a5"}`,
      }}
    >
      {isScanned ? "Scanned" : "Unscanned"}
    </Box>
  );
}