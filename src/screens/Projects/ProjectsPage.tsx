import React, { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import Page from '../../components/layout/Page'
import NavBar from '../../components/layout/NavBar'
import Content from '../../components/layout/Content'
import TabBar from '../../components/layout/TabBar'
import Text from '../../components/elements/Text'
import Legend from '../../components/elements/Legend'
import Input from '../../components/elements/Input'
import Button from '../../components/elements/Button'
import Badge, { type BadgeVariant } from '../../components/elements/Badge'
import Table, { type TableColumn } from '../../components/elements/Table'
import Svg from '../../components/elements/Svg'
import Observer from '../../components/elements/Observer'
import Http from '../../core/Http'
import format from '../../utils/format'
import toast from '../../utils/toast'

export interface SyncProject {

  id: number
  name: string
  url: string
  branch?: string
  envs?: Record<string, string>
  commands?: Record<string, any>
  status?: string
  createdAt?: string
  updatedAt?: string

}

const PAGE_LIMIT = 10

function resolveStatusBadge(status?: string): { label: string, variant: BadgeVariant } {

  const s = String(status || 'stopped').toLowerCase()

  if (s === 'running') return { label: 'Rodando', variant: 'success' }

  if (s === 'building' || s === 'cloning' || s === 'starting' || s === 'restarting' || s === 'stopping') return { label: s, variant: 'warning' }

  if (s === 'error') return { label: 'Erro', variant: 'error' }

  return { label: 'Parado', variant: 'default' }

}

export default function ProjectsPage() {

  const navigate = useNavigate()

  const [ projects, setProjects ] = useState<SyncProject[]>([])

  const [ total, setTotal ] = useState(0)

  const [ page, setPage ] = useState(1)

  const [ search, setSearch ] = useState('')

  const [ activeQuery, setActiveQuery ] = useState('')

  const [ loading, setLoading ] = useState(false)

  const hasMore = projects.length < total

  const getPage = useCallback(async (targetPage: number, query: string, replace: boolean) => {

    try {

      setLoading(true)

      const { success, data, total: responseTotal, message } = await Http.get('api/project', { page: targetPage, limit: PAGE_LIMIT, input: query })

      if (!success) return toast('error', message || 'Não foi possível carregar os projetos.', 3)

      const incoming: SyncProject[] = Array.isArray(data) ? data : []

      const nextTotal = Number(responseTotal) || 0

      setTotal(nextTotal)

      setPage(targetPage)

      setProjects(prev => replace ? incoming : [ ...prev, ...incoming ])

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

  const columns: TableColumn<SyncProject>[] = [
    {
      key: 'name',
      label: 'Projeto',
      render: row => <Text className="font-bold text-1 whitespace-nowrap">{row.name}</Text>,
    },
    {
      key: 'branch',
      label: 'Branch',
      render: row => <Legend className="text-2 whitespace-nowrap">{row.branch || 'main'}</Legend>,
    },
    {
      key: 'url',
      label: 'Repositório',
      render: row => <Legend className="text-2 max-w-xs truncate">{row.url}</Legend>,
    },
    {
      key: 'status',
      label: 'Status',
      render: row => {

        const badge = resolveStatusBadge(row.status)

        return <Badge variant={badge.variant} dot>{badge.label}</Badge>

      },
    },
    {
      key: 'updatedAt',
      label: 'Atualizado',
      render: row => <Legend className="text-2 whitespace-nowrap">{format.fullDate(row.updatedAt || row.createdAt) || '—'}</Legend>,
    },
    {
      key: 'go',
      label: '',
      className: 'w-8 text-right',
      render: () => <Svg name="chevron-right" className="h-5 w-5 fill-2 ml-auto"/>,
    },
  ]

  return (

    <Page>

      <NavBar/>

      <Content tittle="Projetos">

        <div className="flex items-center gap-2">

          <Input type="text" value={search} onChange={setSearch} onEnter={handleSearch} placeholder="Buscar container..." icon="search" className="flex-1 min-w-0"/>

          <Button type="2" onClick={handleSearch}>Buscar</Button>

          <Button type="3" icon="plus" onClick={() => navigate('/projects/new')}>Novo</Button>

        </div>

        <Table columns={columns} data={projects} emptyText={loading ? 'Carregando projetos...' : 'Nenhum projeto encontrado.'} onRowClick={row => navigate(`/projects/${row.id}`)}/>

        <Observer onIntersect={handleLoadMore} disabled={loading || !hasMore} className="flex items-center justify-center py-2">

          {loading && <Legend className="text-2">Carregando...</Legend>}

        </Observer>

      </Content>

      <TabBar/>

    </Page>

  )

}
