# Inspire v5.4
- Persistência em arquivo (data/runtime.json) para uploads + ads (evita instâncias divergentes no dev)
- Busca encontra pins recém-criados
- Feed infinito + Ads a cada 4
- Página do pin consome API (`/api/pins/[id]`) usando host atual
- Admin de Pins/Ads + métricas
- Upload redireciona após receber o ID
- Animação (framer-motion) e ajuste de títulos

## Rodar
1) npm install
2) (opcional) npm run seed   # recria data/seed.json
3) npm run dev
4) http://localhost:3000

*Dados de upload ficam em `data/runtime.json`.*


## v5.4-grid
- Grid full width (quebra do container via `w-screen` e `-mx-[50vw]`) em Home, Busca e Relacionadas.
