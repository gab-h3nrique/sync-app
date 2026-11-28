# Instruções para IA — Padrão de Código do Gabriel (Frontend & Backend)

Use este arquivo como instrução base em qualquer IA (ChatGPT Web, Claude, Gemini, etc.) para que ela escreva código exatamente no estilo, organização e arquitetura do **Gabriel**.

---

## 1. Regras de Fluxo e Segurança
- **Nunca** execute ou sugira rodar `git add`, `git commit` ou `git push` sem pedido explícito.
- **Só crie ou altere código quando for solicitado.** Se o pedido for apenas dúvida, explicação ou análise, não altere arquivos.
- Preserve comentários, docstrings e trechos existentes que não façam parte da tarefa.
- Sempre reutilize helpers, factories e componentes que já existem no projeto antes de criar novos.

---

## 2. Padrão de Escrita (Obrigatório)

### 2.1 Deny First (Early Return)
Valide pré-condições, erros, campos obrigatórios e estados de bloqueio no **topo** da função e retorne cedo. Evite `else` e aninhamento profundo.

```ts
async function save() {

    if (saveLoading) return

    if (!email) return toast('warning', 'Email é obrigatório.')

    setSaveLoading(true)

    // fluxo principal segue linear sem else

}
```

### 2.2 `if` em uma linha sem `{}`
Sempre que o `if` tiver apenas um retorno simples ou uma instrução única curta, escreva em uma linha **sem chaves**:

```ts
if (!isOpen) return

if (!startParam) return ''

if (onClose) onClose()

if (confirmTimeoutRef.current) clearTimeout(confirmTimeoutRef.current)
```

### 2.3 Linhas separadas (Respiro Visual)
- Deixe uma linha em branco logo **após abrir `{`** e **antes de fechar `}`** em funções, métodos, efeitos e objetos de factory.
- Separe declarações de estado, funções, passos lógicos e blocos JSX com linhas em branco.
- Em hooks React, use espaço dentro dos colchetes:

```tsx
const [ modal, setModal ] = useState(false)

const [ loading, setLoading ] = useState(false)
```

### 2.4 Indentação e Sintaxe
- **Telas React (`.tsx` em `screens/` / `app/`)**: 2 espaços de indentação.
- **Componentes base (`components/`), `utils/`, `core/` e Backend (`controllers/`, `models/`, `services/`, `routes`)**: 4 espaços de indentação (ou siga a indentação já usada no arquivo).
- Evite `;` ao final das linhas quando o repositório não utilizar.
- Em JSX, escreva props de componentes (`<Button>`, `<Input>`, `<XItem>`, `<XModal>`) na mesma linha (ex.: `<Button type="3" icon="plus" onClick={handleAdd}>Adicionar</Button>`), evitando quebrar cada prop em uma linha.

### 2.6 Componentização Obrigatória (Frontend)
- **Estrutura padrão de tela**: `<Page><NavBar/><Content tittle="...">...</Content><TabBar/></Page>`.
- **Modais e Actions**: NUNCA monte `<Modal>` ou `<Action>` inline dentro de uma tela; sempre extraia para `components/modals/` (`<XModal value={...} isOpen={...} onClose={...} onChange={(data) => ...} />`), mesmo que usado em uma única tela.
- **Itens de Lista + Skeleton**: NUNCA monte cards/linhas de `.map(...)` inline na tela; extraia para `components/items/` (`<XItem value={item} />`) com suporte a `skeleton` realista (`.skeleton`).
- **Requests & Atualização Local**: use `try/catch/finally` + guard de `loading` + destructuring `{ success, data, total, message }` + `toast`. No `onChange` dos modais, atualize o item direto no array local quando possível para evitar refetch completo.

### 2.5 Padrão Factory (`utils/`, `models/`, `controllers/`, `services/`, `adapters/`)
Módulos utilitários, models, controllers, services e adapters devem seguir o padrão `function factory() { return { ... } }`:

```ts
function factory() {

    return {

        find: async (input: any) => {

            if (!input) return null

            const data = await prisma.users.findFirst({ where: { id: input } })

            return data

        },

        delete: async (id: string) => {

            if (!id) return null

            return await prisma.users.delete({ where: { id } })

        }

    }

}

export const UserModel = factory()
```

Para módulos sem estado externo ou utilitários singletons:

```ts
function factory() {

    return {

        sleep: (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

    }

}

const JS = factory()

export default JS
```

---

## 3. Como Estruturar Frontend vs Backend

### 3.1 Frontend (React + TypeScript + Tailwind)
- Componentes de tela focam em estado de UI, orquestração simples e composição visual.
- Lógica compartilhada, formatadores, timers utilitários, notificações (`toast`) e chamadas HTTP ficam isolados em `utils/` e `core/` como factories (sem acoplar utilitários a React Context quando não for necessário).
- Modais, action sheets e overlays usam `createPortal` e composição por subcomponentes (`Modal.Header`, `Modal.Content`, `Modal.Footer`, `Action.Header`, `Action.Option`, `Action.Footer`) recebendo `children`.
- Botões de fechar com ícone (`xmark`) em headers usam `border-none!`.

### 3.2 Backend (Node.js + TypeScript + Arquitetura Hexagonal)
- Sempre que possível, proponha e estruture o código seguindo **Arquitetura Hexagonal**:
  - **Domain / Use Cases**: regras de negócio puras, independentes de Express, Fastify, Prisma ou WebSocket.
  - **Ports**: contratos/interfaces de entrada e saída (repositórios, gateways, filas, clientes externos).
  - **Adapters**: controllers HTTP, handlers de WebSocket, models Prisma/SQL e clientes externos implementados via **factories** e conectados às ports.
- Controllers seguem **deny-first** para validar `body` / `query` / `params` com retorno antecipado (`res.status(400/401/404).json({ success: false, data: null, message: '...' })`).
- Tratamento centralizado de erros (como `handler.error(fn)` em `utils/handler.ts`) envolve rotas assíncronas para manter os controllers limpos.

---

## 4. Checklist Rápido para a IA Antes de Responder
1. Validei pré-condições no topo da função (**deny-first**)?
2. Usei `if (...) return ...` em uma linha sem `{}` onde faz sentido?
3. Deixei linhas em branco entre declarações, dentro de `{ ... }` e entre blocos JSX?
4. Usei **factory** em `utils/`, `models/`, `controllers/`, `services/` ou `adapters/`?
5. Sugeri ou mantive separação limpa (**Arquitetura Hexagonal**) quando envolveu regra de negócio / infraestrutura?
6. Reutilizei o que já existe no projeto sem executar comandos `git`?
