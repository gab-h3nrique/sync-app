import React, { useCallback, useEffect, useState } from 'react'
import Page from '../../components/layout/Page'
import NavBar from '../../components/layout/NavBar'
import Content from '../../components/layout/Content'
import TabBar from '../../components/layout/TabBar'
import Subtittle from '../../components/elements/Subtittle'
import Text from '../../components/elements/Text'
import Legend from '../../components/elements/Legend'
import Input from '../../components/elements/Input'
import Button from '../../components/elements/Button'
import Badge, { type BadgeVariant } from '../../components/elements/Badge'
import Select from '../../components/elements/Select'
import Modal from '../../components/elements/Modal'
import Svg from '../../components/elements/Svg'
import Observer from '../../components/elements/Observer'
import Http from '../../core/Http'
import toast from '../../utils/toast'

export interface SyncUser {

  id: string
  name: string
  email: string
  role: number
  createdAt?: string
  updatedAt?: string

}

const PAGE_LIMIT = 10

const ROLE_OPTIONS = [
  { label: 'Administrador', value: 100 },
  { label: 'Supervisor', value: 200 },
  { label: 'Membro', value: 300 },
]

function resolveRoleBadge(role?: number): { label: string, variant: BadgeVariant } {

  const r = Number(role)

  if (r === 100) return { label: 'Admin', variant: 'success' }

  if (r === 200) return { label: 'Supervisor', variant: 'warning' }

  return { label: 'Membro', variant: 'default' }

}

export default function UsersPage() {

  const [ users, setUsers ] = useState<SyncUser[]>([])

  const [ total, setTotal ] = useState(0)

  const [ page, setPage ] = useState(1)

  const [ search, setSearch ] = useState('')

  const [ activeQuery, setActiveQuery ] = useState('')

  const [ loading, setLoading ] = useState(false)

  const [ initialLoaded, setInitialLoaded ] = useState(false)

  const [ formModal, setFormModal ] = useState(false)

  const [ deleteModal, setDeleteModal ] = useState<SyncUser | null>(null)

  const [ saving, setSaving ] = useState(false)

  const [ editingId, setEditingId ] = useState<string | null>(null)

  const [ name, setName ] = useState('')

  const [ email, setEmail ] = useState('')

  const [ password, setPassword ] = useState('')

  const [ role, setRole ] = useState(300)

  const hasMore = users.length < total

  const getPage = useCallback(async (targetPage: number, query: string, replace: boolean) => {

    try {

      setLoading(true)

      const { success, data, total: responseTotal, message } = await Http.get('api/user', { page: targetPage, limit: PAGE_LIMIT, input: query })

      if (!success) return toast('error', message || 'Não foi possível carregar os usuários.', 3)

      const incoming: SyncUser[] = Array.isArray(data) ? data : []

      const nextTotal = Number(responseTotal) || 0

      setTotal(nextTotal)

      setPage(targetPage)

      setUsers(prev => replace ? incoming : [ ...prev, ...incoming ])

    } catch(error: any) {

      toast('error', error?.message || 'Erro ao carregar usuários.', 3)

    } finally {

      setLoading(false)

      setInitialLoaded(true)

    }

  }, [])

  useEffect(() => {

    getPage(1, activeQuery, true)

  }, [ activeQuery, getPage ])

  function handleSearch() {

    setActiveQuery(search.trim())

  }

  function handleLoadMore() {

    if (loading || !hasMore) return

    getPage(page + 1, activeQuery, false)

  }

  function handleOpenCreate() {

    setEditingId(null)

    setName('')

    setEmail('')

    setPassword('')

    setRole(300)

    setFormModal(true)

  }

  function handleOpenEdit(user: SyncUser) {

    setEditingId(user.id)

    setName(user.name || '')

    setEmail(user.email || '')

    setPassword('')

    setRole(Number(user.role) || 300)

    setFormModal(true)

  }

  async function handleSave() {

    try {

      if (saving) return

      setSaving(true)

      if (!name.trim()) return toast('warning', 'Informe o nome do usuário.', 2)

      if (!email.trim()) return toast('warning', 'Informe o e-mail.', 2)

      if (!editingId && !password) return toast('warning', 'Informe a senha.', 2)

      const payload: Record<string, any> = {
        id: editingId || undefined,
        name: name.trim(),
        email: email.trim(),
        role: Number(role) || 300,
      }

      if (password) payload.password = password

      const { success, message } = await Http.post('api/user', payload)

      if (!success) return toast('error', message || 'Não foi possível salvar o usuário.', 3)

      toast('success', 'Usuário salvo com sucesso!', 2)

      setFormModal(false)

      getPage(1, activeQuery, true)

    } catch(error: any) {

      toast('error', error?.message || 'Erro ao salvar usuário.', 3)

    } finally {

      setSaving(false)

    }

  }

  async function handleDelete() {

    try {

      if (!deleteModal || saving) return

      setSaving(true)

      const { success, message } = await Http.delete('api/user', { id: deleteModal.id })

      if (!success) return toast('error', message || 'Não foi possível excluir o usuário.', 3)

      toast('success', 'Usuário excluído.', 2)

      setDeleteModal(null)

      getPage(1, activeQuery, true)

    } catch(error: any) {

      toast('error', error?.message || 'Erro ao excluir usuário.', 3)

    } finally {

      setSaving(false)

    }

  }

  return (

    <Page>

      <NavBar/>

      <Content tittle="Usuários">

        <div className="flex items-center gap-2">

          <Input type="text" value={search} onChange={setSearch} onEnter={handleSearch} placeholder="Buscar usuário..." icon="search" className="flex-1 min-w-0"/>

          <Button type="2" onClick={handleSearch}>Buscar</Button>

          <Button type="3" icon="plus" onClick={handleOpenCreate}>Novo</Button>

        </div>

        {initialLoaded && users.length === 0 && !loading && (

          <div className="flex flex-col items-center justify-center gap-2 p-6 rounded-2xl border-1 background-2 text-center">

            <Svg name="user" className="h-8 w-8 fill-2"/>

            <Subtittle>Nenhum usuário encontrado</Subtittle>

            <Legend className="text-2">Cadastre um novo usuário para liberar o acesso ao painel.</Legend>

          </div>

        )}

        <div className="flex flex-col gap-2">

          {users.map(user => {

            const badge = resolveRoleBadge(user.role)

            return (

              <article key={user.id} onClick={() => handleOpenEdit(user)} className="flex items-center justify-between gap-3 p-3 rounded-2xl border-1 background-2 cursor-pointer button-effect">

                <div className="flex flex-col min-w-0 flex-1 gap-1">

                  <div className="flex items-center gap-2 flex-wrap">

                    <Text className="font-bold text-1 truncate">{user.name}</Text>

                    <Badge variant={badge.variant} dot>{badge.label}</Badge>

                  </div>

                  <Legend className="text-2 truncate">{user.email}</Legend>

                </div>

                <div className="flex items-center gap-2 shrink-0">

                  <Button type="1" icon="xmark" className="border-none! p-1! text-indicator-3" classNameIcon="fill-indicator-3" onClick={(e: any) => { e.stopPropagation(); setDeleteModal(user) }} aria-label="Excluir usuário"/>

                </div>

              </article>

            )

          })}

        </div>

        <Observer onIntersect={handleLoadMore} disabled={loading || !hasMore} className="flex items-center justify-center py-2">

          {loading && <Legend className="text-2">Carregando...</Legend>}

        </Observer>

      </Content>

      <Modal isOpen={formModal} onClose={() => setFormModal(false)}>

        <Modal.Header>

          <Subtittle>{editingId ? 'Editar Usuário' : 'Novo Usuário'}</Subtittle>

          <Button type="1" icon="xmark" className="border-none! p-0! ml-auto items-center justify-center" onClick={() => setFormModal(false)} aria-label="Fechar"/>

        </Modal.Header>

        <Modal.Content className="flex flex-col gap-3">

          <div className="flex flex-col gap-1">

            <Legend>Nome</Legend>

            <Input type="text" value={name} onChange={setName} placeholder="Ex: Gabriel Henrique" disabled={saving}/>

          </div>

          <div className="flex flex-col gap-1">

            <Legend>E-mail</Legend>

            <Input type="email" value={email} onChange={setEmail} placeholder="email@exemplo.com" disabled={saving}/>

          </div>

          <div className="flex flex-col gap-1">

            <Legend>{editingId ? 'Nova Senha (opcional)' : 'Senha'}</Legend>

            <Input type="password" value={password} onChange={setPassword} placeholder={editingId ? 'Deixe em branco para manter' : '••••••••'} disabled={saving}/>

          </div>

          <div className="flex flex-col gap-1">

            <Legend>Perfil</Legend>

            <Select value={role} onChange={setRole} options={ROLE_OPTIONS} labelName="label" valueName="value" disabled={saving}/>

          </div>

        </Modal.Content>

        <Modal.Footer>

          <Button type="2" onClick={() => setFormModal(false)} disabled={saving}>Cancelar</Button>

          <Button type="3" icon="check" onClick={handleSave} disabled={saving}>{saving ? 'Salvando...' : 'Salvar'}</Button>

        </Modal.Footer>

      </Modal>

      <Modal isOpen={Boolean(deleteModal)} onClose={() => setDeleteModal(null)}>

        <Modal.Header>

          <Subtittle>Excluir usuário</Subtittle>

          <Button type="1" icon="xmark" className="border-none! p-0! ml-auto items-center justify-center" onClick={() => setDeleteModal(null)} aria-label="Fechar"/>

        </Modal.Header>

        <Modal.Content>

          <Text>{`Tem certeza que deseja excluir "${deleteModal?.name}"?`}</Text>

        </Modal.Content>

        <Modal.Footer>

          <Button type="2" onClick={() => setDeleteModal(null)} disabled={saving}>Cancelar</Button>

          <Button type="3" icon="xmark" onClick={handleDelete} disabled={saving}>{saving ? 'Excluindo...' : 'Excluir'}</Button>

        </Modal.Footer>

      </Modal>

      <TabBar/>

    </Page>

  )

}
