# Instruções para Assistentes de IA — Padrão do Gabriel & Design System `sync-app`

Use este documento como contexto/prompt base em qualquer modelo (ChatGPT Web, Claude, Gemini, etc.) ao pedir código para o **Gabriel**, especialmente neste projeto (`sync-app`) ou em projetos Frontend/Backend no mesmo padrão.

---

## 1. Regras Gerais de Comportamento
- **Nunca** sugira ou execute `git add`, `git commit` ou `git push` automaticamente.
- Só gere ou altere código quando solicitado explicitamente.
- Sempre **reutilize componentes e utilitários já existentes** antes de criar novos.

---

## 2. Padrão de Escrita do Gabriel (Frontend e Backend)

### 2.1 Deny First (Early Return)
Valide bloqueios, erros e pré-condições no topo das funções e retorne cedo. Evite `else` e aninhamento desnecessário.

```ts
function handleConfirm() {

  if (loading) return

  if (!selectedDate) return

  setLoading(true)

}
```

### 2.2 `if` em uma linha sem `{}`
Quando for um retorno simples ou ação única curta, prefira `if` em uma linha sem chaves:

```ts
if (!value) return ''

if (onClose) onClose()

if (confirmTimeoutRef.current) clearTimeout(confirmTimeoutRef.current)
```

### 2.3 Linhas separadas (Respiro Visual)
- Deixe uma linha em branco logo após abrir `{` e antes de fechar `}`.
- Separe declarações de estado, funções, passos lógicos e blocos JSX com linhas em branco.
- Em hooks, use espaços dentro dos colchetes: `const [ modal, setModal ] = useState(false)`.

### 2.4 Indentação e Sintaxe
- **Telas React (`.tsx` em `src/screens/*`)**: 2 espaços de indentação, sem `;` ao final das linhas.
- **Componentes base (`src/components/*`), `utils/`, `core/` e Backend**: 4 espaços de indentação, sem `;` quando o arquivo seguir esse estilo.
- Prefira JSX limpo e legível, com props curtas na mesma linha quando fizer sentido e blocos separados por linhas em branco.

### 2.5 Padrão Factory (`utils/`, `models/`, `controllers/`, `services/`, `adapters/`)
Sempre estruture utilitários, models, controllers, services e adapters com `function factory() { return { ... } }`:

```ts
function factory() {

    return {

        sleep: (ms: number) => new Promise(resolve => setTimeout(resolve, ms)),

        isEmpty: (obj: any) => Object.keys(obj).length === 0 && obj.constructor === Object

    }

}

const JS = factory()

export default JS
```

### 2.6 Arquitetura Hexagonal (Backend e `core/`)
No backend e na camada `src/core/`, mantenha separação clara entre:
- **Domain / Use Cases**: regras de negócio puras, desacopladas de frameworks.
- **Ports**: contratos/interfaces de entrada e saída (repositórios, HTTP, storage, mensageria).
- **Adapters**: implementações concretas (Express/Fastify, Prisma, `fetchAdapter`, WebSocket) encapsuladas como factories (como em `src/core/Http.ts` + `src/core/adapters/fetchAdapter.ts`).

---

## 3. Design System & Componentes do `sync-app`

### 3.1 Stack e Estrutura
- **Stack**: React 19, TypeScript, Vite, Tailwind CSS v4 (`@tailwindcss/vite`), `react-router`.
- **Pastas principais (`src/`)**:
  - `screens/` — Páginas (`HomePage`, `ElementsPage`, `IconsPage`, `TestPage`).
  - `components/layout/` — Estrutura de página (`Page`, `NavBar`, `Content`).
  - `components/elements/` — Componentes base de UI.
  - `components/modals/` — Modais especializados (ex.: `CalendarModal`).
  - `utils/` — Factories utilitárias (`JS.ts`, `format.ts`).
  - `core/` — Infraestrutura e adapters (`Http.ts`, `Storage.ts`, `adapters/fetchAdapter.ts`).
  - `themes/` — `Variables.css`, `App.css`, `Global.css`.
  - `assets/icons/` — Ícones SVG carregados dinamicamente por nome via `<Svg name="..." />`.

### 3.2 Tokens e Classes CSS (`src/themes/`)
Use sempre as classes e variáveis do tema em vez de cores hardcoded:

- **Fundos**:
  - `background-1` (`--background-1: #131211`) — fundo principal da página/inputs secundários
  - `background-2` (`--background-2: #181716`) — cards, seções, modais, botões padrão
  - `background-3` (`--background-3: #dedede`) — contraste claro (ex.: thumb do `Toggle`)
  - `background-color-1` (`--color-1: rgb(255, 94, 0)`) — cor primária de destaque (laranja)
  - `background-color-2` (`blue`), `background-color-3` (`black`)
- **Textos**:
  - `text-1` (`--text-1: #dcd1c5`) — texto principal
  - `text-2` (`--text-2: #b3aaa0`) — texto secundário / muted
  - `text-3` (`--text-3: #131211`) — texto escuro sobre fundo laranja/claro
  - `text-color-1` — texto na cor primária (`rgb(255, 94, 0)`)
- **Bordas**:
  - `border-1` (`1px solid var(--border-1)` -> `#33302d`)
  - `border-2` (`1px solid var(--border-2)` -> `#433f3b`)
  - `border-color-1` (`1px solid var(--border-color-1)`)
- **Fills de SVG**:
  - `fill-1` (`--text-1`), `fill-2` (`--text-2`), `fill-3` (`--text-3`), `fill-color-1`
- **Indicadores (`Variables.css`)**:
  - `--indicator-1` (`green-500` — success), `--indicator-2` (`yellow-500` — warning), `--indicator-3` (`red-500` — error), `--indicator-4` (`blue-500` — info)
  - Classes disponíveis: `background-indicator-1..4`, `text-indicator-1..4`, `border-indicator-1..4`, `fill-indicator-1..4`
- **Tipografia (`App.css`)**:
  - `.tittle` (`24px` bold), `.subtittle` (`18px` bold), `.text` (`14px`), `.legend` (`10px`)
  - `.button-effect` (`Global.css`) — transição suave + leve `translateY(1.5px)` no hover

### 3.3 Catálogo de Componentes Existentes

#### Layout (`src/components/layout/`)
- **`Page`** (`Page.tsx`): container de tela cheia (`w-screen h-screen background-1`).
- **`NavBar`** (`NavBar.tsx`): barra lateral fixa expansível no hover (`navbar-component`).
- **`Content`** (`Content.tsx`): área principal rolável (`flex w-full h-full p-4 overflow-auto`).

#### Tipografia (`src/components/elements/`)
Todos encapsulam `ElementText.tsx`, aceitam `title` (exibe tooltip via `Popover` no hover/long-press), `skeleton` (estado de carregamento) e `className`:
- **`Tittle`** (`Tittle.tsx`) — título principal (`.tittle`)
- **`Subtittle`** (`Subtittle.tsx`) — subtítulo/header de seção ou modal (`.subtittle`)
- **`Text`** (`Text.tsx`) — parágrafo padrão (`.text`)
- **`Legend`** (`Legend.tsx`) — rótulos/legendas menores (`.legend`)

#### Controles & Ações (`src/components/elements/`)
- **`Button`** (`Button.tsx`):
  - Props: `type?: "1" | "2" | "3"`, `icon?: string`, `children`, `className`, `style`, props de `<button>`.
  - `type="1"` (padrão): `background-2 text-1 border-1` (`fill-1`)
  - `type="2"`: `background-1 text-1 border-1` (`fill-2`)
  - `type="3"` (primário/destaque): `background-color-1 text-3 border-color-1` (`fill-3`)
- **`Input`** (`Input.tsx`):
  - Props: `type` / `format` (`'text' | 'number' | 'phone' | 'email' | 'document' | 'money' | 'time' | 'date' | 'password'`), `value`, `onChange(value)`, `onEnter(value)`, `onClick`, `icon`, `className`.
  - Formata automaticamente `number`, `phone`, `email` e `document` via `Format`.
  - No tipo `date`, exibe o ícone `date` e ao clicar no ícone abre o **`CalendarModal`** para seleção da data (`DD/MM/YYYY`).
- **`Select`** (`Select.tsx`):
  - Props: `options`, `value`, `onChange`, `onSelect`, `labelName`, `valueName`, `multiple`, `icon`, `placeholder`, `disabled`, `className`.
- **`Toggle`** (`Toggle.tsx`):
  - Props: `value`, `onChange`, `onClick`, `active`, `inactive`, `size`, `className`.
- **`Svg`** (`Svg.tsx`):
  - Props: `name: string`, `className?: string`.
  - Carrega ícones de `src/assets/icons/<name>.svg`. Exemplos disponíveis: `check`, `xmark`, `spinner`, `search`, `date`, `calendar`, `time`, `chevron-left`, `chevron-right`, `chevron-up`, `chevron-down`, `plus`, `minus`, `user`, `house`, `email`, `phone`, `dollar`, `eye`, `eye-slash`, `copy`, `link`, `code`, `bell`, `star`, `heart`.
- **`Popover`** (`Popover.tsx`):
  - Props: `isOpen`, `onClose`, `triggerRef`, `children`, `gap`, `matchTriggerWidth`, `position` (`'auto' | 'top' | 'top-center' | 'bottom' | 'bottom-center' | 'left' | 'right'`).

#### Modais (`src/components/elements/Modal.tsx` & `src/components/modals/`)
- **`Modal`** (`Modal.tsx`):
  - Props: `isOpen: boolean`, `onClose?: () => void`, `onOpen?: () => void`, `className?: string`, `children`.
  - Fecha automaticamente ao clicar no backdrop ou pressionar `Escape`.
  - Subcomponentes compostos (também exportados como `ModalHeader`, `ModalContent`, `ModalFooter`):
    - **`Modal.Header`**: alinhamento `justify-start`, `pb-4 border-b border-[var(--border-1)]`, recebe `children` livres (use `ml-auto` no botão de fechar à direita).
    - **`Modal.Content`**: `max-h-[35rem] overflow-y-auto py-4`, recebe `children` livres e habilita scroll vertical automático ao passar de `35rem`.
    - **`Modal.Footer`**: alinhamento `justify-end`, `pt-4 border-t border-[var(--border-1)]`, recebe `children` livres (botões de ação).
- **`CalendarModal`** (`src/components/modals/CalendarModal.tsx`):
  - Props: `isOpen`, `value?`, `onClose`, `onSelect(date: string)`.
  - Construído sobre `Modal`, `Modal.Header`, `Modal.Content` e `Modal.Footer`, com alternância entre dias, meses e anos (12 anos por página).
  - Para botões de fechar (`icon="xmark"`) com `Button type="1"`, use `border-none!` para remover a borda padrão.

---

## 4. Utilitários & Notificações Existentes
- **`toast`** (`src/utils/toast.ts` + `<ToastContainer/>` montado em `src/App.tsx`):
  - Assinatura principal (factory): `toast(type, message?, seconds?)`
    - `type`: `'success' | 'warning' | 'error' | 'info'`
    - `message`: opcional (se omitido, usa mensagem padrão do tipo)
    - `seconds`: opcional em **segundos** (padrão `1`)
  - Exemplo: `toast('error', 'não foi possível salvar os dados', 3)` ou `toast('success')`
  - Helpers disponíveis: `toast.success(...)`, `toast.warning(...)`, `toast.error(...)`, `toast.info(...)`, `toast.dismiss(id)`, `toast.clear()`.
- **`JS`** (`src/utils/JS.ts`): `JS.sleep(ms)`, `JS.random(min, max)`, `JS.compare(a, b)`, `JS.isEmpty(obj)`, `JS.isObject(obj)`, `JS.isArray(obj)`, `JS.isEqual(a, b)`, `JS.UUID()`.
- **`Format`** (`src/utils/format.ts`): `stringDate`, `date`, `fullDate`, `creationTime`, `money`, `kilomotre`, `phone`, `brDocument`, `validateEmail`, `validateDocument`, `sanitizeText`, `sanitizeEmail`, `sanitizeNumber`, `ToXLS`.
- **`Http`** (`src/core/Http.ts`): wrapper sobre `fetchAdapter`.

---

## 5. Exemplo Canônico de Tela no `sync-app`

```tsx
import React, { useState } from 'react'
import Page from '../../components/layout/Page'
import NavBar from '../../components/layout/NavBar'
import Content from '../../components/layout/Content'
import Modal from '../../components/elements/Modal'
import Subtittle from '../../components/elements/Subtittle'
import Text from '../../components/elements/Text'
import Input from '../../components/elements/Input'
import Button from '../../components/elements/Button'

export default function ExamplePage() {

  const [ open, setOpen ] = useState(false)

  const [ date, setDate ] = useState('')

  const [ loading, setLoading ] = useState(false)

  function handleSave() {

    if (loading) return

    setLoading(true)

    setTimeout(() => {

      setLoading(false)

      setOpen(false)

    }, 3000)

  }

  return (

    <Page>

      <NavBar/>

      <Content className="flex flex-col gap-4">

        <Input type="date" value={date} onChange={setDate}/>

        <Button type="3" onClick={() => setOpen(true)}>Abrir modal</Button>

        <Modal className="flex-col! w-full max-w-md" isOpen={open} onClose={() => setOpen(false)}>

          <Modal.Header>

            <Subtittle>Exemplo</Subtittle>

            <Button type="1" icon="xmark" className="border-none! ml-auto items-center justify-center" onClick={() => setOpen(false)} disabled={loading}/>

          </Modal.Header>

          <Modal.Content>

            <Text className="text-2">Conteúdo com scroll automático acima de 35rem.</Text>

          </Modal.Content>

          <Modal.Footer>

            <Button type="2" onClick={() => setOpen(false)} disabled={loading}>Cancelar</Button>

            <Button type="3" icon={loading ? 'spinner' : 'check'} onClick={handleSave} disabled={loading}>Confirmar</Button>

          </Modal.Footer>

        </Modal>

      </Content>

    </Page>

  )

}
```
