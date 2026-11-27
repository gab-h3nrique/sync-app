# Instruções do Projeto `sync-app` — Como Agir & Design System

Use este documento ao pedir qualquer tela, componente, modal, integração ou ajuste dentro do **`sync-app`**. Combine com o `AI_INSTRUCTIONS_STYLE.md` para garantir tanto o **padrão de código do Gabriel** quanto o **uso correto do Design System do projeto**.

---

## 1. Como a IA Deve Agir no `sync-app`
1. **Nunca recrie componentes que já existem**: antes de criar `<button>`, `<input>`, `<textarea>`, `<select>`, `<table>`, `<hr>`, `<p>`, `<h2>`, badge, tag, card, modal, action sheet ou alerta customizado, use `Button`, `Input`, `Textarea`, `Select`, `Checkbox`, `Radio`, `Toggle`, `Badge`, `Tag`, `Card`, `Table`, `Hr`, `Tittle`, `Subtittle`, `Text`, `Legend`, `Modal`, `Action`, `CalendarModal`, `Popover`, `Svg` e `toast`.
2. **Use sempre os tokens CSS do tema**: nunca coloque cores hex hardcoded quando houver `.background-1..3`, `.text-1..3`, `.border-1..2`, `.fill-1..3`, `.background-color-1`, `.text-color-1` ou `.indicator-1..4`.
3. **Atenção ao Tailwind v4 + CSS customizado (`Variables.css`)**: classes como `.border-1`, `.background-1`, `.text-1` estão fora de `@layer`. Para sobrescrever uma delas com utilitário Tailwind (ex.: remover borda do botão fechar ou mudar `flex-direction` do `Modal`), use `!` no final: `border-none!`, `flex-col!`, `text-3!`.
4. **Respeite a estrutura de pastas (`src/`)**:
   - `src/screens/<Modulo>/` — páginas/telas (2 espaços de indentação)
   - `src/components/layout/` — estrutura base de página (`Page`, `NavBar`, `Content`)
   - `src/components/elements/` — componentes atômicos/reutilizáveis (4 espaços de indentação)
   - `src/components/modals/` — modais específicos/reutilizáveis (ex.: `CalendarModal`)
   - `src/utils/` — factories utilitárias (`JS.ts`, `format.ts`, `toast.ts`)
   - `src/core/` — camada de portas/adapters (`Http.ts`, `Storage.ts`, `adapters/fetchAdapter.ts`)
   - `src/themes/` — `Variables.css`, `App.css`, `Global.css`
   - `src/assets/icons/` — SVGs carregados por nome via `<Svg name="..." />`

---

## 2. Tokens e Classes de Tema (`src/themes/`)

### 2.1 Cores Base (`Variables.css`)
- **Fundos**:
  - `background-1` (`#131211`) — fundo principal da aplicação
  - `background-2` (`#181716`) — superfície de cards, seções, modais, inputs e `Button type="1"`
  - `background-3` (`#dedede`) — contraste claro
  - `background-color-1` (`rgb(255, 94, 0)`) — cor primária (laranja)
  - `background-color-2` (`blue`), `background-color-3` (`black`)
- **Textos**:
  - `text-1` (`#dcd1c5`) — texto padrão principal
  - `text-2` (`#b3aaa0`) — texto secundário / descrição
  - `text-3` (`#131211`) — texto escuro sobre fundo laranja/claro
  - `text-color-1` — destaque na cor primária
- **Bordas**:
  - `border-1` (`1px solid #33302d`)
  - `border-2` (`1px solid #433f3b`)
  - `border-color-1` (`1px solid rgb(255, 94, 0)`)
- **Fills de SVG**:
  - `fill-1`, `fill-2`, `fill-3`, `fill-color-1`, `fill-color-2`, `fill-color-3`
- **Indicadores (cores Tailwind no `Variables.css`)**:
  - `--indicator-1`: verde (`green-500` — `success`)
  - `--indicator-2`: amarelo (`yellow-500` — `warning`)
  - `--indicator-3`: vermelho (`red-500` — `error`)
  - `--indicator-4`: azul (`blue-500` — `info`)
  - Classes: `background-indicator-1..4`, `text-indicator-1..4`, `border-indicator-1..4`, `fill-indicator-1..4`

### 2.2 Tipografia & Efeitos (`App.css` & `Global.css`)
- `.tittle` (`24px` bold), `.subtittle` (`18px` bold), `.text` (`14px`), `.legend` (`10px`)
- `.bold`, `.normal`, `.light`, `.maxwidth` (`1080px`)
- `.button-effect` — transição suave com leve `translateY(1.5px)` no hover

---

## 3. Catálogo de Componentes Existentes

### 3.1 Layout (`src/components/layout/`)
- **`Page`**: wrapper raiz de tela cheia (`w-screen h-screen background-1`).
- **`NavBar`**: sidebar fixa lateral que expande no hover (`.navbar-component`).
- **`TabBar`**: barra inferior/navegação móvel (`tabbar-component`).
- **`Content`**: container principal de conteúdo (`flex w-full h-full p-4 overflow-auto`).

### 3.2 Tipografia (`src/components/elements/`)
Todos encapsulam `ElementText.tsx`, aceitam `title` (exibe tooltip via `Popover` no hover/touch), `skeleton` e `className`:
- **`Tittle`** — título principal
- **`Subtittle`** — subtítulo / título de modal ou seção
- **`Text`** — texto corrido / parágrafo
- **`Legend`** — rótulos pequenos / cabeçalhos de grade

### 3.3 Formulários, Controles e Ícones (`src/components/elements/`)
- **`Button`** (`Button.tsx`):
  - `type="1"` (padrão): `background-2 text-1 border-1` (`fill-1`)
  - `type="2"`: `background-1 text-1 border-1` (`fill-2`)
  - `type="3"` (ação principal): `background-color-1 text-3 border-color-1` (`fill-3`)
  - `icon?: string` — renderiza `<Svg name={icon} className="h-5 w-5 ..." />` à direita do `children`.
  - Para botão fechar com `xmark` em header de modal, use `type="1"` com `border-none!`.
- **`Input`** (`Input.tsx`):
  - `type` / `format`: `'text' | 'number' | 'phone' | 'email' | 'document' | 'money' | 'time' | 'date' | 'password'`
  - `value`, `onChange(value)`, `onEnter(value)`, `onClick`, `icon`, `className`
  - Formata automaticamente `number`, `phone`, `email` e `document` via `Format`.
  - Quando `type="date"` / `format="date"`, exibe o ícone `date` e, ao clicar no ícone, abre automaticamente o **`CalendarModal`** para seleção da data (`DD/MM/YYYY`).
- **`Select`** (`Select.tsx`):
  - `options`, `value`, `onChange`, `onSelect`, `labelName`, `valueName`, `multiple`, `icon`, `placeholder`, `disabled`, `className`.
- **`Toggle`** (`Toggle.tsx`):
  - `value`, `onChange`, `onClick`, `active`, `inactive`, `size`, `className`.
- **`Textarea`** (`Textarea.tsx`):
  - `value`, `onChange(value)`, `onEnter(value)` (`Ctrl/Cmd+Enter`), `rows`, `placeholder`, `disabled`, `className`.
- **`Checkbox`** (`Checkbox.tsx`):
  - `checked` / `value`, `onChange(checked)`, `label`, `disabled`, `children`, `className`. Usa ícones `square` / `square-check`.
- **`Radio`** (`Radio.tsx`):
  - `value`, `optionValue`, `checked`, `name`, `label`, `disabled`, `onChange`, `children`. Inclui **`Radio.Group`** (`options`, `value`, `direction: 'row' | 'col'`, `onChange`).
- **`Badge`** (`Badge.tsx`):
  - `variant`: `'default' | 'primary' | 'success' | 'warning' | 'error' | 'info'` (usa `--indicator-1..4`), `dot?: boolean`, `icon?: string`, `children`.
- **`Tag`** (`Tag.tsx`):
  - `children`, `icon?: string`, `active?: boolean`, `disabled?: boolean`, `onClick`, `onRemove` (renderiza `xmark`).
- **`Card`** (`Card.tsx`):
  - Container com `background-2 border-1 rounded-2xl p-4` e subcomponentes **`Card.Header`**, **`Card.Content`**, **`Card.Footer`** (também exportados como `CardHeader`, `CardContent`, `CardFooter`).
- **`Table`** (`Table.tsx`):
  - Aceita uso declarativo (`columns: TableColumn[]`, `data`, `emptyText`, `onRowClick`) ou composição livre com **`Table.Head`**, **`Table.Body`**, **`Table.Row`**, **`Table.Th`**, **`Table.Td`** (também exportados como `Thead`, `Tbody`, `Tr`, `Th`, `Td`).
- **`Hr`** (`Hr.tsx`):
  - Divisor horizontal (`<hr>`) usando `var(--border-1)`. Aceita `className` e props padrão de `<hr>`.
- **`Svg`** (`Svg.tsx`):
  - `name` corresponde ao arquivo em `src/assets/icons/<name>.svg`.
  - Principais ícones disponíveis: `check`, `xmark`, `spinner`, `search`, `date`, `calendar`, `time`, `chevron-left`, `chevron-right`, `chevron-up`, `chevron-down`, `plus`, `minus`, `user`, `house`, `email`, `phone`, `dollar`, `eye`, `eye-slash`, `copy`, `link`, `code`, `bell`, `star`, `heart`, `circle-check`, `circle-exclamation`, `circle-xmark`.
- **`Popover`** (`Popover.tsx`):
  - `isOpen`, `onClose`, `triggerRef`, `children`, `gap`, `matchTriggerWidth`, `position` (`'auto' | 'top' | 'top-center' | 'bottom' | 'bottom-center' | 'left' | 'right'`).
- **`Image`** (`Image.tsx`):
  - Exibe uma imagem com fallback automático (ícone `image-solid`) quando `src` está vazio ou carrega com erro.
  - Props: `src`, `alt`, `fit` (`'cover' | 'contain' | 'fill' | 'none'`, padrão `'cover'`), `preview` (abre `Modal` com imagem em tamanho real ao clicar), `fallback` (JSX alternativo ao fallback padrão), `className` (aplica ao wrapper), `imgClassName`.
  - Uso: `<Image src="..." alt="..." preview className="h-28 w-28 rounded-xl"/>`.
- **`ImageArea`** (`ImageArea.tsx`):
  - Área de upload para uma imagem com drag-and-drop, clique para selecionar, borda tracejada (`border-dashed`), conversão automática de formato/qualidade e editor integrado (`ImageEditorModal`).
  - Props: `value?: File | string | null`, `onChange?: (file: File | null) => void`, `format?: 'webp' | 'png' | 'jpg' | 'jpeg'` (padrão `'webp'`), `quality?: number` (padrão `1`), `accept` (padrão `'image/*'`), `maxSizeMb` (padrão `10`), `title`, `description`, `disabled`, `className` (altura padrão `h-44`, customizável via `className`).
  - Quando há imagem, exibe botões no canto superior direito: editar (`icon="edit"`, abre `ImageEditorModal` com remoção de fundo inteligente, crop, Canva X/Y, zoom, proporção `Livre`/`1:1`/`16:9`/`4:3`/`9:16` e grade de 9 posições) e remover (`icon="xmark"`).
  - Uso: `<ImageArea value={file} onChange={setFile} format="webp" quality={0.8} maxSizeMb={5}/>`.
- **`Drag`** / **`Drag.Item`** (`Drag.tsx`):
  - Reordenação por drag-and-drop nativo (pointer events, sem lib). Suporta `direction: 'vertical' | 'horizontal' | 'both'`.
  - O pai `<Drag>` não aplica `gap` padrão e o `<Drag.Item>` não aplica `padding`, borda ou fundo padrão, permitindo total customização via `className` (ex.: estilo de item de `Action`, `Card`, etc.).
  - Props do `<Drag>`: `items` (array de objetos), `onChange(newItems)`, `direction` (padrão `'vertical'`), `keyName` (campo id, padrão `'id'`), `disabled`, `className`.
  - Props do `<Drag.Item>`: `id` (valor do campo `keyName`), `disabled`, `className`, `children`.
  - Botões e elementos interativos dentro do item devem ter `data-drag-ignore="true"` para não acionar o arraste.
  - Uso: `<Drag items={list} onChange={setList} direction="vertical" keyName="id" className="gap-2"><Drag.Item id={item.id} className="p-3 rounded-xl border-1 background-2">...</Drag.Item></Drag>`.

### 3.4 Modais & Action Sheets (`Modal.tsx`, `Action.tsx` & `CalendarModal.tsx`)
- **`Modal`** (`src/components/elements/Modal.tsx`):
  - Props: `isOpen`, `onClose`, `onOpen`, `className`, `children`.
  - Fecha ao clicar no backdrop ou pressionar `Escape`.
  - Use `className="flex-col! ..."` para modais empilhados verticalmente.
  - Subcomponentes compostos (também exportados como `ModalHeader`, `ModalContent`, `ModalFooter`):
    - **`Modal.Header`**: `justify-start`, `pb-4 border-b border-[var(--border-1)]`, recebe `children` livres (use `ml-auto` no botão fechar).
    - **`Modal.Content`**: `max-h-[35rem] overflow-y-auto py-4`, recebe `children` livres e ativa scroll vertical ao passar de `35rem`.
    - **`Modal.Footer`**: `justify-end`, `pt-4 border-t border-[var(--border-1)]`, recebe `children` livres.
- **`Action`** (`src/components/elements/Action.tsx`):
  - Menu de ações/bottom sheet responsivo com animação de subida (`translate-y-[100vh]` -> `translate-y-0`): no mobile (`<= 650px`) fica ancorado na base (`rounded-b-none!`) sem subir para o centro; no desktop (`>= 650px`) centraliza na tela.
  - Props: `isOpen`, `onClose`, `onOpen?`, `title?`, `options?: ActionOption[]` (`label`, `description?`, `icon?`, `danger?`, `disabled?`, `onClick`), `closeOnSelect?` (padrão `true`), `className?`, `children?`.
  - Subcomponentes compostos: **`Action.Header`** (aceita `children`, `onClose?`, `className?`), **`Action.Option`** (item clicável com `label`, `description?`, `icon?`, `danger?`, `disabled?`, `onClick`) e **`Action.Footer`** (`justify-end`).
- **`CalendarModal`** (`src/components/modals/CalendarModal.tsx`):
  - Props: `isOpen`, `value?`, `onClose`, `onSelect(date: string)`.
  - Construído com `Modal`, `Modal.Header`, `Modal.Content` e `Modal.Footer`.
  - Permite alternar clicando no **Mês** (grade de 12 meses), no **Ano** (grade de 12 anos por página com `<` / `>`) e nos **Dias**, além de botão **Hoje** e duplo clique no dia.

### 3.5 Notificações (`ToastContainer` + `toast`)
- **`<ToastContainer/>`** já fica montado globalmente em `src/App.tsx` (renderizado via portal no canto superior direito, `z-[10000]`).
- **`toast`** (`src/utils/toast.ts`) é uma factory desacoplada do React (pode ser importada e chamada em qualquer tela, modal, `core/` ou `utils/`):
  - Assinatura: `toast(type, message?, seconds?)`
    - `type`: `'success' | 'warning' | 'error' | 'info'`
    - `message`: opcional (se omitida, usa mensagem padrão do tipo)
    - `seconds`: opcional em **segundos** (padrão `1`)
  - Exemplos:
    - `toast('success', 'Dados salvos com sucesso.', 3)`
    - `toast('warning', 'Preencha os campos obrigatórios.', 2)`
    - `toast('error', 'Não foi possível salvar os dados.', 3)`
    - `toast('info')` (usa mensagem padrão e duração de `1s`)
  - Também disponíveis: `toast.success(...)`, `toast.warning(...)`, `toast.error(...)`, `toast.info(...)`, `toast.dismiss(id)`, `toast.clear()`.

---

## 4. Utilitários e Core Existentes
- **`JS`** (`src/utils/JS.ts`): `sleep(ms)`, `random(min, max)`, `compare(a, b)`, `isEmpty(obj)`, `isObject(obj)`, `isArray(obj)`, `isEqual(a, b)`, `UUID()`.
- **`Format`** (`src/utils/format.ts`): `stringDate`, `date`, `fullDate`, `creationTime`, `money`, `kilomotre`, `phone`, `brDocument`, `validateEmail`, `validateDocument`, `sanitizeText`, `sanitizeEmail`, `sanitizeNumber`, `ToXLS`.
- **`Http`** (`src/core/Http.ts`) e **`Storage`** (`src/core/Storage.ts`): abstrações para infraestrutura/adapters.

---

## 5. Exemplo Padrão de Tela no `sync-app`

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
import toast from '../../utils/toast'

export default function ExamplePage() {

  const [ open, setOpen ] = useState(false)

  const [ date, setDate ] = useState('')

  const [ loading, setLoading ] = useState(false)

  function handleSave() {

    if (loading) return

    if (!date) return toast('warning', 'Selecione uma data antes de confirmar.', 2)

    setLoading(true)

    setTimeout(() => {

      setLoading(false)

      setOpen(false)

      toast('success', 'Registro salvo com sucesso.', 3)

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

            <Subtittle>Confirmar operação</Subtittle>

            <Button type="1" icon="xmark" className="border-none! ml-auto items-center justify-center" onClick={() => setOpen(false)} disabled={loading}/>

          </Modal.Header>

          <Modal.Content>

            <Text className="text-2">Conteúdo com altura máxima de 35rem e scroll automático.</Text>

          </Modal.Content>

          <Modal.Footer>

            <Button type="2" onClick={() => setOpen(false)} disabled={loading}>Cancelar</Button>

            <Button type="3" icon={loading ? 'spinner' : 'check'} onClick={handleSave} disabled={loading}>{loading ? 'Salvando...' : 'Confirmar'}</Button>

          </Modal.Footer>

        </Modal>

      </Content>

    </Page>

  )

}
```
