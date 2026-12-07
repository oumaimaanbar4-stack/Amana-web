import { Box, Paper, Stack, Typography } from "@mui/material";
import FactCheckOutlinedIcon from "@mui/icons-material/FactCheckOutlined";

export default function ProofsHeader() {
  return (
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
          <FactCheckOutlinedIcon sx={{ fontSize: 27, color: "#0755A6" }} />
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
  );
}