import React, { useEffect, useRef, useState } from 'react'
import Page from '../../components/layout/Page'
import NavBar from '../../components/layout/NavBar'
import Content from '../../components/layout/Content'
import TabBar from '../../components/layout/TabBar'
import Select from '../../components/elements/Select'
import Tittle from '../../components/elements/Tittle'
import Legend from '../../components/elements/Legend'
import Subtittle from '../../components/elements/Subtittle'
import Text from '../../components/elements/Text'
import Toggle from '../../components/elements/Toggle'
import Input from '../../components/elements/Input'
import Button from '../../components/elements/Button'
import Svg from '../../components/elements/Svg'
import Modal from '../../components/elements/Modal'
import Action, { type ActionOption } from '../../components/elements/Action'
import Textarea from '../../components/elements/Textarea'
import Checkbox from '../../components/elements/Checkbox'
import Radio from '../../components/elements/Radio'
import Badge from '../../components/elements/Badge'
import Tag from '../../components/elements/Tag'
import Card from '../../components/elements/Card'
import Table, { type TableColumn } from '../../components/elements/Table'
import Image from '../../components/elements/Image'
import ImageArea from '../../components/elements/ImageArea'
import Drag from '../../components/elements/Drag'
import Hr from '../../components/elements/Hr'
import toast from '../../utils/toast'

export default function ElementsPage() {

  const [ selectSingle, setSelectSingle ] = useState('teste 1')

  const [ selectMulti, setSelectMulti ] = useState('oi')

  const [ toggleValue, setToggleValue ] = useState(1)

  const [ inputValue, setInputValue ] = useState('')

  const [ inputLoading, setInputLoading ] = useState(false)

  const [ modalOpen, setModalOpen ] = useState(false)

  const [ confirmModalOpen, setConfirmModalOpen ] = useState(false)

  const [ confirmLoading, setConfirmLoading ] = useState(false)

  const [ actionOpen, setActionOpen ] = useState(false)

  const [ action2Open, setAction2Open ] = useState(false)

  const [ textareaValue, setTextareaValue ] = useState('')

  const [ checked, setChecked ] = useState(true)

  const [ radioValue, setRadioValue ] = useState('pro')

  const [ tags, setTags ] = useState([ 'React', 'TypeScript', 'Tailwind' ])

  const [ activeTag, setActiveTag ] = useState('React')

  const [ imageFile, setImageFile ] = useState<File | null>(null)

  const [ dragItems, setDragItems ] = useState([
    { id: '1', label: 'Item Alpha', icon: 'star' },
    { id: '2', label: 'Item Beta', icon: 'bell' },
    { id: '3', label: 'Item Gamma', icon: 'heart' },
    { id: '4', label: 'Item Delta', icon: 'code' },
  ])

  const confirmTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => {

    if (confirmTimeoutRef.current) clearTimeout(confirmTimeoutRef.current)

  }, [])

  function handleCloseConfirmModal() {

    if (confirmTimeoutRef.current) clearTimeout(confirmTimeoutRef.current)

    confirmTimeoutRef.current = null

    setConfirmLoading(false)

    setConfirmModalOpen(false)

  }

  function handleConfirmModalAction() {

    if (confirmLoading) return

    setConfirmLoading(true)

    confirmTimeoutRef.current = setTimeout(() => {

      confirmTimeoutRef.current = null

      setConfirmLoading(false)

      setConfirmModalOpen(false)

      toast('success', 'Ação confirmada com sucesso!')

    }, 3000)

  }

  function handleRemoveTag(target: string) {

    setTags(prev => prev.filter(item => item !== target))

  }

  const OPTIONS = [
    { name: 'teste', value: 'teste 1' },
    { name: 'kkk', value: 'kkk 1' },
  ]

  const OPTIONS_2 = [ 'oi', 'tudo bem', 'como vai' ]

  const menuOptions: ActionOption[] = [
    { label: 'Configurações', icon: 'code', onClick: () => setAction2Open(true) },
    { label: 'Ajuda e suporte', icon: 'bell', onClick: () => toast('info', 'Ajuda e suporte') },
    { label: 'Sair da conta', icon: 'xmark', danger: true, onClick: () => toast('warning', 'Sair da conta') },
  ]

  const menuOptions2: ActionOption[] = [
    { label: 'Configurações', icon: 'code', onClick: () => toast('info', 'Configurações') },
    { label: 'Ajuda e suporte', icon: 'bell', onClick: () => toast('info', 'Ajuda') },
  ]

  const radioOptions = [
    { label: 'Plano Starter', value: 'starter' },
    { label: 'Plano Pro', value: 'pro' },
    { label: 'Plano Enterprise', value: 'enterprise' },
  ]

  const tableColumns: TableColumn[] = [
    { key: 'name', label: 'Projeto' },
    { key: 'stack', label: 'Stack' },
    {
      key: 'status',
      label: 'Status',
      render: row => <Badge variant={row.variant} dot>{row.status}</Badge>
    },
    {
      key: 'actions',
      label: 'Ações',
      className: 'text-right',
      render: row => (

        <div className="flex justify-end">

          <Button type="1" icon="chevron-right" onClick={() => toast('info', `Abrindo ${row.name}`)}>Ver</Button>

        </div>

      )
    },
  ]

  const tableData = [
    { id: 1, name: 'sync-app', stack: 'React + Vite', status: 'Ativo', variant: 'success' },
    { id: 2, name: 'pulsar-socket', stack: 'Node + WS', status: 'Atenção', variant: 'warning' },
    { id: 3, name: 'service-bot', stack: 'TypeScript', status: 'Offline', variant: 'error' },
  ]

  return (

    <Page>

      <NavBar/>

      <Content tittle="Elements">

        <Card className="w-full max-w-2xl">

          <Card.Header>

            <Subtittle>Tipografia & Ícones</Subtittle>

          </Card.Header>

          <Card.Content>

            <div className="flex items-center gap-3">

              <Svg name="number" className="h-10 w-10 fill-1 shrink-0"/>

              <div className="flex flex-col gap-1 min-w-0">

                <Tittle title="Tooltip no título" skeleton>Tittle com skeleton</Tittle>

                <Tittle title="Tooltip no título">Tittle padrão</Tittle>

              </div>

            </div>

            <Hr/>

            <Subtittle>Subtittle</Subtittle>

            <Text>Text padrão do sistema</Text>

            <Legend title="This is a legend">Legend com tooltip</Legend>

          </Card.Content>

        </Card>

        <Card className="w-full max-w-2xl">

          <Card.Header>

            <Subtittle>Select & Toggle</Subtittle>

          </Card.Header>

          <Card.Content>

            <div className="flex flex-wrap items-center gap-3">

              <Select options={OPTIONS} labelName="name" valueName="value" value={selectSingle} onChange={setSelectSingle}/>

              <Select options={OPTIONS_2} value={selectMulti} onChange={setSelectMulti} icon="chevron-right" multiple/>

              <Toggle size={0.8} value={toggleValue} onChange={setToggleValue} active="1" inactive="2"/>

            </div>

          </Card.Content>

        </Card>

        <Card className="w-full max-w-2xl">

          <Card.Header>

            <Subtittle>Inputs</Subtittle>

          </Card.Header>

          <Card.Content>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">

              <Input type="number" value={inputValue} onChange={setInputValue} onEnter={() => setInputLoading(!inputLoading)} icon={inputLoading ? 'spinner' : 'search'}/>

              <Input type="document" value={inputValue} onChange={setInputValue} onEnter={() => setInputLoading(!inputLoading)}/>

              <Input type="email" value={inputValue} onChange={setInputValue} onEnter={() => setInputLoading(!inputLoading)}/>

              <Input type="phone" value={inputValue} onChange={setInputValue} onEnter={() => setInputLoading(!inputLoading)}/>

              <Input type="money" value={inputValue} onChange={setInputValue} onEnter={() => setInputLoading(!inputLoading)}/>

              <Input type="time" value={inputValue} onChange={setInputValue} onEnter={() => setInputLoading(!inputLoading)}/>

              <Input type="date" value={inputValue} onChange={setInputValue} onEnter={() => setInputLoading(!inputLoading)}/>

              <Input type="password" value={inputValue} onChange={setInputValue} onEnter={() => setInputLoading(!inputLoading)}/>

            </div>

          </Card.Content>

        </Card>

        <Card className="w-full max-w-2xl">

          <Card.Header>

            <Subtittle>Botões, Toast, Modal & Action</Subtittle>

          </Card.Header>

          <Card.Content>

            <div className="flex flex-wrap gap-2">

              <Button type="1" icon="spinner">Tipo 1</Button>

              <Button type="2" icon="check">Tipo 2</Button>

              <Button type="3" icon="plus">Tipo 3</Button>

            </div>

            <Hr/>

            <div className="flex flex-wrap gap-2">

              <Button type="2" onClick={() => toast('info', 'This is a toast message!')}>Toast Info</Button>

              <Button type="2" onClick={() => toast('success', 'This is a toast message!')}>Toast Success</Button>

              <Button type="2" onClick={() => toast('warning', 'This is a toast message!')}>Toast Warning</Button>

              <Button type="2" onClick={() => toast('error', 'Erro de exemplo no toast!')}>Toast Error</Button>

            </div>

            <Hr/>

            <div className="flex flex-wrap gap-2">

              <Button onClick={() => setActionOpen(true)}>Action</Button>

              <Button icon="chevron-right" onClick={() => setAction2Open(true)}>Action 2</Button>

              <Button onClick={() => setModalOpen(true)} type="3" icon="spinner">Modal</Button>

              <Button onClick={() => setConfirmModalOpen(true)} type="3">Confirm Modal</Button>

            </div>

          </Card.Content>

        </Card>

        <Card className="w-full max-w-2xl">

          <Card.Header>

            <Subtittle>Formulário, Badges & Tags</Subtittle>

            <Badge variant="primary" className="ml-auto" dot>Novo Kit</Badge>

          </Card.Header>

          <Card.Content>

            <Textarea value={textareaValue} onChange={setTextareaValue} placeholder="Digite uma observação..."/>

            <Checkbox checked={checked} onChange={setChecked} label="Aceito os termos de uso"/>

            <Radio.Group name="plano" value={radioValue} options={radioOptions} direction="row" onChange={setRadioValue}/>

            <div className="flex flex-wrap gap-2">

              <Badge variant="default" dot>Padrão</Badge>

              <Badge variant="primary" icon="star">Destaque</Badge>

              <Badge variant="success" dot>Sucesso</Badge>

              <Badge variant="warning" dot>Atenção</Badge>

              <Badge variant="error" dot>Erro</Badge>

              <Badge variant="info" dot>Info</Badge>

            </div>

            <div className="flex flex-wrap gap-2">

              {tags.map(item => (

                <Tag key={item} icon="tags" active={activeTag === item} onClick={() => setActiveTag(item)} onRemove={() => handleRemoveTag(item)}>{item}</Tag>

              ))}

            </div>

          </Card.Content>

          <Card.Footer>

            <Button type="2" onClick={() => setTags([ 'React', 'TypeScript', 'Tailwind' ])}>Resetar tags</Button>

            <Button type="3" icon="check" onClick={() => toast('success', `Selecionado: ${radioValue}`)}>Salvar</Button>

          </Card.Footer>

        </Card>

        <div className="w-full max-w-2xl">

          <Table columns={tableColumns} data={tableData}/>

        </div>

        <Card className="w-full max-w-2xl">

          <Card.Header>

            <Subtittle>Image</Subtittle>

          </Card.Header>

          <Card.Content>

            <div className="flex flex-wrap gap-3 items-start">

              <Image src="https://picsum.photos/seed/sync/200/200" alt="Exemplo picsum" preview className="h-28 w-28 rounded-xl"/>

              <Image src="" alt="Sem imagem" className="h-28 w-28 rounded-xl"/>

              <Image src="https://picsum.photos/seed/avatar/200/200" alt="Avatar" fit="cover" preview className="h-28 w-28 rounded-full"/>

            </div>

          </Card.Content>

        </Card>

        <Card className="w-full max-w-2xl">

          <Card.Header>

            <Subtittle>ImageArea</Subtittle>

          </Card.Header>

          <Card.Content>

            <ImageArea value={imageFile} onChange={setImageFile} format="webp" quality={0.9} maxSizeMb={5} title="Arraste uma imagem ou clique para selecionar" description="PNG, JPG ou WEBP"/>

          </Card.Content>

          <Card.Footer>

            <Button type="2" onClick={() => setImageFile(null)}>Limpar</Button>

            <Button type="3" icon="check" onClick={() => toast('success', imageFile ? `Arquivo: ${imageFile.name}` : 'Nenhuma imagem')}>Confirmar</Button>

          </Card.Footer>

        </Card>

        <Card className="w-full max-w-2xl">

          <Card.Header>

            <Subtittle>Drag</Subtittle>

          </Card.Header>

          <Card.Content>

            <Drag items={dragItems} onChange={setDragItems} direction="vertical" keyName="id" className="gap-2">

              {dragItems.map(item => (

                <Drag.Item key={item.id} id={item.id} className="flex items-center gap-3 p-3 rounded-xl border-1 background-2">

                  <Svg name={item.icon} className="text-3 w-4 h-4 shrink-0"/>

                  <span className="text-1 text-sm">{item.label}</span>

                  <Button type="1" icon="xmark" data-drag-ignore="true" className="border-none! p-0! ml-auto" onClick={() => setDragItems(prev => prev.filter(d => d.id !== item.id))}/>

                </Drag.Item>

              ))}

            </Drag>

          </Card.Content>

          <Card.Footer>

            <Button type="2" onClick={() => setDragItems([
              { id: '1', label: 'Item Alpha', icon: 'star' },
              { id: '2', label: 'Item Beta', icon: 'bell' },
              { id: '3', label: 'Item Gamma', icon: 'heart' },
              { id: '4', label: 'Item Delta', icon: 'code' },
            ])}>Resetar</Button>

          </Card.Footer>

        </Card>

        <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)}>

          <Text>Conteúdo simples do modal.</Text>

        </Modal>

        <Modal isOpen={confirmModalOpen} onClose={handleCloseConfirmModal}>

          <Modal.Header>

            <Subtittle>Confirmar ação</Subtittle>

            <Button type="1" icon="xmark" className="border-none! p-0! ml-auto items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed" onClick={handleCloseConfirmModal} disabled={confirmLoading} aria-label="Fechar modal"/>

          </Modal.Header>

          <Modal.Content>

            <Text className="text-2 leading-relaxed">Deseja confirmar esta ação de exemplo?</Text>

          </Modal.Content>

          <Modal.Footer>

            <Button type="2" className="items-center disabled:opacity-50 disabled:cursor-not-allowed" onClick={handleCloseConfirmModal} disabled={confirmLoading}>Cancelar</Button>

            <Button type="3" icon={confirmLoading ? 'spinner' : 'check'} className="items-center disabled:opacity-70 disabled:cursor-not-allowed" onClick={handleConfirmModalAction} disabled={confirmLoading}>{confirmLoading ? 'Confirmando...' : 'Confirmar'}</Button>

          </Modal.Footer>

        </Modal>

        <Action isOpen={actionOpen} onClose={() => setActionOpen(false)} options={menuOptions} title="Ações"/>

        <Action isOpen={action2Open} onClose={() => setAction2Open(false)} options={menuOptions2}/>

      </Content>

      <TabBar/>

    </Page>

  )

}
