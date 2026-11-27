import { useCallback, useEffect, useState } from 'react'
import Page from '../../components/layout/Page'
import NavBar from '../../components/layout/NavBar'
import Content from '../../components/layout/Content'
import TabBar from '../../components/layout/TabBar'
import Input from '../../components/elements/Input'
import Button from '../../components/elements/Button'
import Table, { type TableColumn } from '../../components/elements/Table'
import Badge, { type BadgeVariant } from '../../components/elements/Badge'
import Modal from '../../components/elements/Modal'
import Legend from '../../components/elements/Legend'
import Text from '../../components/elements/Text'
import Subtittle from '../../components/elements/Subtittle'
import Svg from '../../components/elements/Svg'
import Observer from '../../components/elements/Observer'
import Json from '../../components/elements/Json'
import Http from '../../core/Http'
import format from '../../utils/format'
import toast from '../../utils/toast'

export interface SyncFail {

  id: number
  type?: string
  name?: string
  message?: string
  data?: any
  error?: any
  resolved?: boolean
  status?: string
  createdAt?: string
  updatedAt?: string

}

const PAGE_LIMIT = 10

function resolveTypeBadge(type?: string): { label: string, variant: BadgeVariant } {

  const t = String(type || 'error').toLowerCase()

  if (t === 'warning' || t === 'warn') return { label: type || 'warning', variant: 'warning' }

  if (t === 'info') return { label: type || 'info', variant: 'default' }

  return { label: type || 'error', variant: 'error' }

}

function resolveStatusBadge(fail: SyncFail): { label: string, variant: BadgeVariant, isResolved: boolean } {

  const isResolved = Boolean(fail.resolved) || String(fail.status || '').toLowerCase() === 'resolved'

  if (isResolved) return { label: 'Resolvido', variant: 'success', isResolved: true }

  return { label: 'Pendente', variant: 'error', isResolved: false }

}

export default function FailsPage() {

  const [ fails, setFails ] = useState<SyncFail[]>([])

  const [ total, setTotal ] = useState(0)

  const [ page, setPage ] = useState(1)

  const [ search, setSearch ] = useState('')

  const [ activeQuery, setActiveQuery ] = useState('')

  const [ loading, setLoading ] = useState(false)

  const [ selected, setSelected ] = useState<SyncFail | null>(null)

  const [ actionLoading, setActionLoading ] = useState<'resolve' | 'delete' | null>(null)

  const hasMore = fails.length < total

  const getPage = useCallback(async (targetPage: number, query: string, replace: boolean) => {

    try {

      setLoading(true)

      const { success, data, total: responseTotal, message } = await Http.get('api/fail', { page: targetPage, limit: PAGE_LIMIT, input: query })

      if (!success) return toast('error', message || 'Não foi possível carregar as falhas.', 3)

      const incoming: SyncFail[] = Array.isArray(data) ? data : []

      const nextTotal = Number(responseTotal) || 0

      setTotal(nextTotal)

      setPage(targetPage)

      setFails(prev => replace ? incoming : [ ...prev, ...incoming ])

    } catch(error: any) {

      toast('error', error?.message || 'Erro de conexão com o servidor Sync.', 3)

    } finally {

      setLoading(false)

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

  async function handleResolve() {

    if (!selected || actionLoading) return

    try {

      setActionLoading('resolve')

      const { success, message } = await Http.post(`api/fail/${selected.id}/resolve`)

      if (!success) return toast('error', message || 'Não foi possível marcar a falha como resolvida.', 3)

      toast('success', message || 'Falha marcada como resolvida.', 2)

      setSelected(null)

      getPage(1, activeQuery, true)

    } catch(error: any) {

      toast('error', error?.message || 'Erro ao resolver falha.', 3)

    } finally {

      setActionLoading(null)

    }

  }

  async function handleDelete() {

    if (!selected || actionLoading) return

    try {

      setActionLoading('delete')

      const { success, message } = await Http.delete('api/fail', { id: selected.id })

      if (!success) return toast('error', message || 'Não foi possível excluir a falha.', 3)

      toast('success', message || 'Falha excluída.', 2)

      setSelected(null)

      getPage(1, activeQuery, true)

    } catch(error: any) {

      toast('error', error?.message || 'Erro ao excluir falha.', 3)

    } finally {

      setActionLoading(null)

    }

  }

  const columns: TableColumn<SyncFail>[] = [
    {
      key: 'id',
      label: 'ID',
      render: row => <Legend className="text-2 whitespace-nowrap">#{row.id}</Legend>,
    },
    {
      key: 'type',
      label: 'Tipo',
      render: row => {

        const badge = resolveTypeBadge(row.type)

        return <Badge variant={badge.variant}>{badge.label}</Badge>

      },
    },
    {
      key: 'name',
      label: 'Nome',
      render: row => <Text className="font-bold text-1 whitespace-nowrap">{row.name || '—'}</Text>,
    },
    {
      key: 'message',
      label: 'Mensagem',
      render: row => <Legend className="text-2 max-w-xs truncate">{row.message || '—'}</Legend>,
    },
    {
      key: 'status',
      label: 'Status',
      render: row => {

        const badge = resolveStatusBadge(row)

        return <Badge variant={badge.variant} dot>{badge.label}</Badge>

      },
    },
    {
      key: 'createdAt',
      label: 'Data',
      render: row => <Legend className="text-2 whitespace-nowrap">{format.fullDate(row.createdAt || row.updatedAt) || '—'}</Legend>,
    },
    {
      key: 'go',
      label: '',
      className: 'w-8 text-right',
      render: () => <Svg name="chevron-right" className="h-5 w-5 fill-2 ml-auto"/>,
    },
  ]

  const selectedStatus = selected ? resolveStatusBadge(selected) : null

  return (

    <Page>

      <NavBar/>

      <Content tittle="Falhas">

        <div className="flex items-center gap-2">

          <Input type="text" value={search} onChange={setSearch} onEnter={handleSearch} placeholder="Buscar falha..." icon="search" className="flex-1 min-w-0"/>

          <Button type="2" onClick={handleSearch}>Buscar</Button>

        </div>

        <Table columns={columns} data={fails} emptyText={loading ? 'Carregando falhas...' : 'Nenhuma falha encontrada.'} onRowClick={row => setSelected(row)}/>

        <Observer onIntersect={handleLoadMore} disabled={loading || !hasMore} className="flex items-center justify-center py-2">

          {loading && <Legend className="text-2">Carregando...</Legend>}

        </Observer>

      </Content>

      <Modal isOpen={Boolean(selected)} onClose={() => setSelected(null)}>

        <Modal.Header>

          <Subtittle>{selected ? `Falha #${selected.id}` : 'Detalhes da Falha'}</Subtittle>

          <Button type="1" icon="xmark" className="border-none! p-0! ml-auto items-center justify-center" onClick={() => setSelected(null)} aria-label="Fechar"/>

        </Modal.Header>

        {selected && (

          <Modal.Content className="flex flex-col gap-3">

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

              <div className="flex flex-col gap-1">

                <Legend>Tipo</Legend>

                <div>

                  <Badge variant={resolveTypeBadge(selected.type).variant}>{resolveTypeBadge(selected.type).label}</Badge>

                </div>

              </div>

              <div className="flex flex-col gap-1">

                <Legend>Nome</Legend>

                <Text className="break-all">{selected.name || '—'}</Text>

              </div>

            </div>

            <div className="flex flex-col gap-1">

              <Legend>Mensagem</Legend>

              <Text className="break-words">{selected.message || '—'}</Text>

            </div>

            {selected.data !== undefined && selected.data !== null && (

              <Json value={selected.data} title="Data" />

            )}

            {selected.error !== undefined && selected.error !== null && (

              <Json value={selected.error} title="Error" />

            )}

          </Modal.Content>

        )}

        <Modal.Footer>

          <Button type="3" icon="xmark" onClick={handleDelete} disabled={Boolean(actionLoading)}>Excluir</Button>

          {selectedStatus && !selectedStatus.isResolved && (

            <Button type="2" icon="check" onClick={handleResolve} disabled={Boolean(actionLoading)}>Marcar como resolvido</Button>

          )}

        </Modal.Footer>

      </Modal>

      <TabBar/>

    </Page>

  )

}
