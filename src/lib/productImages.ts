export const productImageMap: Record<string, string> = {
  "NEV-SAM-18": "/images/nevera_samsung_18.png", "NEV-LG-21": "/images/nevera_lg_21.png",
  "NEV-MAB-14": "/images/nevera_mabe_14.png", "CON-HOR-7": "/images/congelador.png",
  "EST-MAB-4H": "/images/estufa_4h.png", "EST-WHI-6H": "/images/estufa_4h.png",
  "HOR-OST-45L": "/images/horno_oster.png", "LAV-SAM-17": "/images/lavadora_samsung_17.png",
  "SEC-LG-20": "/images/secadora_lg.png", "AIR-12000": "/images/aire_12000.png",
  "AIR-18000": "/images/aire_12000.png", "AIR-24000": "/images/aire_12000.png",
  "TV-SAM-55": "/images/tv_lg_55.png", "TV-LG-65": "/images/tv_oled_65.png",
  "AUD-SON-BAR": "/images/soundbar.png", "MUE-SOF-3C": "/images/sofa_3c.png",
  "MUE-COM-6S": "/images/comedor_6s.png", "MUE-MES-CT": "/images/mesa_centro.png",
  "MUE-SIL-OF": "/images/silla_oficina.png", "JC-KING-SET": "/images/juego_cuarto_king.png",
  "JC-QUEEN-SET": "/images/juego_cuarto_king.png", "JC-IND-COL": "/images/juego_cuarto_king.png",
  "COC-LIC-OST": "/images/microondas.png", "COC-ARR-18": "/images/microondas.png",
  "COC-MIC-PAN": "/images/microondas.png", "COC-CAF-EXP": "/images/microondas.png",
  "PLA-BD-VAP": "/images/plancha_vapor.png", "PLA-REM-PEL": "/images/plancha_vapor.png",
  "VEN-PIE-18": "/images/ventilador_pie.png", "VEN-PAR-16": "/images/ventilador_pared.png",
};
export function getProductImage(sku: string): string | undefined { return productImageMap[sku]; }
