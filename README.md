# Sync App (Frontend)

Painel web para gerenciamento do **Sync**: acompanhamento de recursos do servidor, controle de containers Docker, logs em tempo real via WebSocket, usuários e registro de falhas.

## Tecnologias

- **Framework**: React 19 + TypeScript
- **Build & Dev**: Vite 8
- **Estilização**: Tailwind CSS v4
- **Roteamento**: React Router v8
- **Gráficos**: ApexCharts (`react-apexcharts`)

---

## Configuração e Execução

### 1. Variável de ambiente (opcional)

Por padrão, quando `VITE_APP_URL_API` não está definida, o app aponta automaticamente para `${window.location.protocol}//${window.location.hostname}:3000` (funcionando tanto em `localhost` quanto pelo IP do servidor na rede local).

Se quiser apontar para outra URL/porta, crie um `.env` na raiz:

```env
VITE_APP_URL_API=http://192.168.1.100:3000
```

### 2. Desenvolvimento

```bash
npm install
npm run dev
```

### 3. Build de produção

```bash
npx vite build
```

Os arquivos estáticos serão gerados na pasta `dist/`.

---

## Telas e Utilização

- **`/login`**: Autenticação via JWT (`7d`) salvo no `localStorage`. Qualquer resposta `401` limpa a sessão e redireciona para o login.
- **`/` (Servidor)**: Dashboard em tempo real (atualização a cada 5s) com uso de CPU, threads, temperatura, memória RAM, armazenamento e consumo de cada container ativo (`docker stats`).
- **`/projects`**: Listagem paginada e busca de projetos cadastrados.
- **`/projects/:id` (e `/projects/new`)**: Cadastro/edição de repositório, branch, `commands`, variáveis de ambiente (`.env`), botões de `Iniciar` / `Reiniciar` / `Parar` / `Excluir`, URL do Webhook de Auto-Deploy e terminal de logs em tempo real via WebSocket.
- **`/users`** *(Admin)*: CRUD completo de usuários e perfis (`Administrador`, `Supervisor`, `Membro`).
- **`/fails`**: Listagem de erros capturados pelo backend com visualizador JSON formatado e ações de **Marcar como resolvido** ou **Excluir**.
- **`/settings`**: Dados da sessão atual, alteração da própria senha e exportação/importação de backup dos projetos em `.json`.

> Para detalhes completos dos endpoints, payloads e WebSocket, consulte o [README do backend](../sync/README.md).
