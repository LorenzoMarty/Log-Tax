# Hospedagem local em Docker (decisão #291)

**Decisão do dono (2026-11-28):** o Log Tax roda só na máquina local, em Docker. Nada é publicado online por enquanto: sem
Cloud Run, Fly, VPS nem Vercel. A decisão de hospedagem remota (e os custos dela) fica adiada; as opções estão no #291.

## Como sobe

| Peça | Como | Porta |
|---|---|---|
| Supabase local (banco, Auth, Storage) | `npm run db:start` (Supabase CLI, usa Docker) | 55321 (API) |
| FastAPI | `npm run api:up` (compose em `api/docker-compose.yml`; `api:down`, `api:logs`) | 8100 |
| Next.js | `npm run dev` | 3000 |

O Next fala com a API só pelo proxy `/api/v1`, com `API_URL=http://localhost:8100` (padrão do `.env.example`).

## Segredos

Ficam em arquivos ignorados pelo git, nunca no compose nem no repositório:

- `api/.env`: `OPENAI_API_KEY`, `OPENAI_MODEL`, `LOGTAX_SUPABASE_JWT_SECRET`, `LOGTAX_SUPABASE_ANON_KEY`,
  `DATA_ENCRYPTION_KEY`, `CRON_SECRET` (o compose carrega o arquivo se existir).
- `.env.local` na raiz: variáveis do Next.

`LOG_TAX_LLM=scripted`, `LOG_TAX_DEMO_SEED` e `LOG_TAX_CNPJ_STUB` só em desenvolvimento e e2e, nunca fora da máquina local.

## Cron local

Sem agendador na nuvem, dispare à mão ou com o `cron` do sistema:

```bash
curl -H "Authorization: Bearer $CRON_SECRET" http://localhost:8100/v1/cron/run
```

## Opções locais além do compose

- **Sem Docker para a API:** `cd api && poetry run uvicorn app.main:app --reload --port 8100` (ver `api/README.md`).
- **Acesso de outro aparelho da rede (ex.: testar no celular):** subir o Next com `next dev -H 0.0.0.0` e abrir pelo IP da máquina;
  não expor a API (8100) diretamente, ela só é acessada pelo proxy do Next.
- **Backup do banco local:** `supabase db dump` (Supabase CLI) antes de resetar com `npm run db:reset`.

## Rollback

Voltar a flag do chat (`NEXT_PUBLIC_CHAT_API` vazio) devolve o chat ao TypeScript; para a API, `git checkout` da tag anterior e
`npm run api:up` reconstrói a imagem. Migrações de banco seguem só para frente (ver `runbook.md`).

## Quando reabrir

Hospedagem remota volta à pauta quando houver usuários reais: nesse caso, retomar as opções do #291 (contêiner em São Paulo).
