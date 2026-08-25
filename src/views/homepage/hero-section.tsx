import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import { LinkButton } from "src/components/link-button";

export function HeroSection() {
  return (
    <Box
      component="section"
      sx={{
        bgcolor: "primary.main",
        color: "primary.contrastText",
        py: { xs: 8, md: 14 },
      }}
    >
      <Container maxWidth="md">
        <Typography variant="h1" gutterBottom>
          Belediyenize doğrudan ulaşın
        </Typography>
        <Typography variant="body1" sx={{ fontSize: "1.15rem", opacity: 0.9 }}>
          Şikayet, istek ve önerileriniz otomatik olarak sınıflandırılır ve
          ilgili müdürlüğe iletilir. Üye olmadan da talep açabilirsiniz.
        </Typography>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ mt: 5 }}>
          <LinkButton
            href="/talep/yeni"
            variant="contained"
            color="secondary"
            size="large"
          >
            Talep oluştur
          </LinkButton>
          {/* Same-page anchor: MUI's own href renders an <a>, no router needed */}
          <Button
            href="#talep-takip"
            variant="outlined"
            size="large"
            sx={{
              color: "inherit",
              borderColor: "currentColor",
              "&:hover": { borderColor: "currentColor" },
            }}
          >
            Talebimi takip et
          </Button>
        </Stack>
      </Container>
    </Box>
  );
}
