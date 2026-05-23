# Reembolso360 Frontend

Frontend corporativo do **Reembolso360**, criado com **React + TypeScript + Vite + Tailwind** e integrado à API Spring Boot do Reembolso360. A aplicação permite login por perfil, criação de solicitações, upload de comprovantes, aprovações, pagamentos e consulta de histórico.

> Este repositório pode ser publicado separadamente do backend. Para funcionar de ponta a ponta, configure `VITE_API_URL` apontando para a URL da API.

## Stack

- React 19
- TypeScript
- Vite
- Tailwind CSS
- TanStack Router
- TanStack Query
- Axios
- Radix UI
- Lucide React
- Sonner para toasts
- localStorage para sessão JWT

## Funcionalidades

- Login real via API com JWT.
- Atalhos demo por perfil, sem expor senha na tela.
- Rotas protegidas.
- Dashboard com indicadores da API.
- Lista, criação e detalhe de solicitações de reembolso.
- Upload e download de comprovantes.
- Aprovação por RH e gestor.
- Geração e baixa de pagamento pelo financeiro.
- Gestão visual de usuários.
- Feedback de carregamento, erro e ações via toast.

## Integração com o Backend

O frontend usa `src/services/api.ts` como cliente central Axios:

- `baseURL`: `import.meta.env.VITE_API_URL || "http://localhost:8080"`
- `Authorization: Bearer TOKEN` enviado automaticamente pelo interceptor.
- Token salvo em `localStorage` com a chave `reembolso360.token`.
- Usuário salvo em `localStorage` com a chave `reembolso360.user`.
- Respostas `401` limpam a sessão e redirecionam para `/login`.

Backend esperado:

- Local: `http://localhost:8080`
- Swagger: `http://localhost:8080/swagger-ui.html`
- Repositório/API: Spring Boot 3 + Java 21 + PostgreSQL

## Variáveis de Ambiente

Copie `.env.example` para `.env`:

```env
VITE_API_URL=http://localhost:8080
```

Exemplos:

```env
# Desenvolvimento local
VITE_API_URL=http://localhost:8080

# Produção ou homologação
VITE_API_URL=https://sua-api-reembolso360.com
```

Não versione `.env`. O arquivo `.env.example` deve ser mantido no Git.

## Como Rodar Localmente

Pré-requisitos:

- Node.js 20+
- npm
- Backend rodando em `http://localhost:8080`

Instalação:

```bash
cd frontend
npm install
```

Desenvolvimento:

```bash
npm run dev
```

Aplicação:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8080`

## Scripts

```bash
npm run dev       # ambiente de desenvolvimento
npm run build     # build de produção
npm run preview   # preview do build
npm run lint      # análise estática
npm run format    # formatação com Prettier
```

## Usuários Demo

A tela de login mostra apenas os perfis. As credenciais ficam documentadas aqui para teste.

Todos usam a senha `123456`.

| Perfil | Nome | E-mail | Uso principal |
|---|---|---|---|
| Administradora | Beatriz Albuquerque | `admin@demo.com` | Visão geral, usuários e acesso amplo |
| Colaborador | Lucas Fernandes | `employee@demo.com` | Criar, anexar comprovante e enviar solicitação |
| RH | Marina Costa | `hr@demo.com` | Analisar comprovantes e aprovar/rejeitar |
| Gestor | Rafael Almeida | `manager@demo.com` | Aprovar valores acima de R$300 |
| Financeiro | Juliana Rocha | `finance@demo.com` | Gerar ordem e marcar pagamento como pago |

## Fluxo de Teste Completo

1. Inicie o backend em `http://localhost:8080`.
2. Inicie o frontend em `http://localhost:5173`.
3. Entre como colaborador e crie uma solicitação.
4. Anexe um comprovante PDF, JPG ou PNG.
5. Envie a solicitação para análise.
6. Entre como RH e aprove.
7. Se o valor for maior que R$300, entre como gestor e aprove.
8. Entre como financeiro, gere a ordem de pagamento e marque como pago.
9. Abra o detalhe da solicitação e confira o histórico.

## Estrutura

```text
src
├── components      # Layout, estados e UI
├── hooks           # Hooks compartilhados
├── lib             # Auth, labels, formatação e utilitários
├── routes          # Rotas TanStack Router
├── services        # Cliente Axios e serviços da API
├── types           # Tipos TypeScript da aplicação
└── styles.css      # Tema, Tailwind e ajustes globais de UX
```

## Build de Produção

```bash
cd frontend
npm install
npm run build
```

O build fica em:

```text
dist/
```

## Deploy

### Vercel

Configure a variável:

```env
VITE_API_URL=https://url-publica-da-api
```

No backend, configure `FRONTEND_URL` com o domínio da Vercel ou mantenha o padrão `https://*.vercel.app` se estiver usando preview/deploy demo.

### Servidor Estático

Gere o build e sirva a pasta `dist/` com Nginx, Cloudflare Pages, Netlify, Vercel ou outro provedor estático.

## Checklist Antes de Publicar no Git

- Conferir se `.env` não está versionado.
- Conferir se `node_modules/` e `dist/` não entraram no commit.
- Manter `.env.example` com a URL local.
- Rodar `npm run build`.
- Confirmar se o backend permite CORS para o domínio do frontend.
- Não colocar senhas demo visíveis na tela; elas ficam apenas neste README.

## Solução de Problemas

- **Erro de CORS:** configure `FRONTEND_URL` no backend com a URL do frontend.
- **401 após login:** limpe o `localStorage` e faça login novamente.
- **API não responde:** confira se o backend está em `http://localhost:8080` ou ajuste `VITE_API_URL`.
- **Upload falha:** confirme se o arquivo é PDF, JPG ou PNG e tem tamanho permitido pelo backend.
