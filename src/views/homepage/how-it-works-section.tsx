import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";

const STEPS = [
  {
    title: "Talebinizi yazın",
    description:
      "Fotoğraf, video veya belge ekleyebilirsiniz. Konum ve mahalle bilgisi talebin doğru birime gitmesini hızlandırır.",
  },
  {
    title: "Sistem sınıflandırır",
    description:
      "Talep konusuna göre kategorilenir, önceliklendirilir ve ilgili müdürlüğe yönlendirilir.",
  },
  {
    title: "Takip edin",
    description:
      "Size verilen takip kodu ile talebinizin hangi aşamada olduğunu üye olmadan görebilirsiniz.",
  },
];

export function HowItWorksSection() {
  return (
    <Box component="section" sx={{ py: { xs: 8, md: 12 } }}>
      <Container maxWidth="lg">
        <Typography variant="h2" align="center" gutterBottom>
          Nasıl işliyor?
        </Typography>
        <Box
          sx={{
            mt: 6,
            display: "grid",
            gap: 3,
            gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
          }}
        >
          {STEPS.map((step, index) => (
            <Paper key={step.title} variant="outlined" sx={{ p: 4, height: "100%" }}>
              <Typography
                variant="h2"
                component="span"
                sx={{ color: "primary.main", opacity: 0.35 }}
              >
                {index + 1}
              </Typography>
              <Typography variant="h3" sx={{ mt: 1 }} gutterBottom>
                {step.title}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {step.description}
              </Typography>
            </Paper>
          ))}
        </Box>
      </Container>
    </Box>
  );
}
