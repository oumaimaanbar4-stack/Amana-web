
import { Box, Paper, Typography } from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import Inventory2Icon from "@mui/icons-material/Inventory2";

function StatCard({ title, value, accentColor, icon, description }) {
  return (
    <Paper
      elevation={0}
      sx={{
        position: "relative",
        p: 2.5,
        bgcolor: "#ffffff",
        borderRadius: "14px",
        border: "1px solid #e5eaf1",
        borderLeft: `4px solid ${accentColor}`,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        minHeight: 115,
        transition: "all 0.25s ease",

        "&:hover": {
          transform: "translateY(-3px)",
          boxShadow: "0 8px 24px rgba(15, 40, 75, 0.09)",
        },
      }}
    >
      <Box>
        <Typography
          sx={{
            color: "#64748b",
            fontSize: 13,
            fontWeight: 600,
            letterSpacing: 0.3,
          }}
        >
          {title}
        </Typography>

        <Typography
          sx={{
            fontSize: 32,
            fontWeight: 800,
            color: "#123B6D",
            mt: 0.7,
            lineHeight: 1.2,
          }}
        >
          {value}
        </Typography>

        <Typography
          sx={{
            color: "#94a3b8",
            fontSize: 11,
            mt: 0.7,
          }}
        >
          {description}
        </Typography>
      </Box>

      <Box
        sx={{
          width: 52,
          height: 52,
          borderRadius: "13px",
          bgcolor: `${accentColor}15`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {icon}
      </Box>
    </Paper>
  );
}

export default function OrdersCards({
  totalParcels,
  enCoursCount,
  livreCount,
}) {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "1fr",
          sm: "repeat(2, 1fr)",
          lg: "repeat(3, 1fr)",
        },
        gap: 2.2,
        mb: 3,
      }}
    >
      <StatCard
        title="TOTAL DES COLIS"
        value={totalParcels}
        description="Envois enregistrés"
        accentColor="#0755A6"
        icon={
          <SendIcon
            sx={{
              fontSize: 27,
              color: "#0755A6",
              transform: "rotate(-45deg)",
            }}
          />
        }
      />

      <StatCard
        title="EN COURS"
        value={enCoursCount}
        description="Envois en distribution"
        accentColor="#F58220"
        icon={
          <LocalShippingIcon
            sx={{ fontSize: 29, color: "#F58220" }}
          />
        }
      />

      <StatCard
        title="LIVRÉS"
        value={livreCount}
        description="Envois remis aux destinataires"
        accentColor="#16A36A"
        icon={
          <Inventory2Icon
            sx={{ fontSize: 28, color: "#16A36A" }}
          />
        }
      />
    </Box>
  );
}
