import React, { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import Page from '../../components/layout/Page'
import NavBar from '../../components/layout/NavBar'
import Content from '../../components/layout/Content'
import TabBar from '../../components/layout/TabBar'
import Subtittle from '../../components/elements/Subtittle'
import Text from '../../components/elements/Text'
import Legend from '../../components/elements/Legend'
import Input from '../../components/elements/Input'
import Textarea from '../../components/elements/Textarea'
import Button from '../../components/elements/Button'
import Card from '../../components/elements/Card'
import Badge, { type BadgeVariant } from '../../components/elements/Badge'
import Modal from '../../components/elements/Modal'
import toast from '../../utils/toast'
import Http from '../../core/Http'
import syncSocket, { type SyncLogEntry } from '../../utils/syncSocket'

interface EnvRow {

  key: string
  value: string

}

function resolveStatusBadge(status?: string): { label: string, variant: BadgeVariant } {

  const s = String(status || 'stopped').toLowerCase()

  if (s === 'running') return { label: 'Rodando', variant: 'success' }

  if (s === 'building' || s === 'cloning' || s === 'starting' || s === 'restarting' || s === 'stopping') return { label: s, variant: 'warning' }

  if (s === 'error') return { label: 'Erro', variant: 'error' }

  return { label: 'Parado', variant: 'default' }

}

function parseEnvsToRows(envs: any): EnvRow[] {

  if (!envs || typeof envs !== 'object') return []

  return Object.entries(envs).map(([ key, value ]) => ({ key, value: String(value ?? '') }))

}

function rowsToEnvs(rows: EnvRow[]): Record<string, string> {

  const result: Record<string, string> = {}

  rows.forEach(row => {

    const cleanKey = row.key.trim()

    if (!cleanKey) return

    result[cleanKey] = row.value

  })

  return result

}

export default function ProjectDetailPage() {

  const navigate = useNavigate()

  const { id } = useParams()

  const isNew = !id || id === 'new'

  const numericId = !isNew ? Number(id) : 0

  const logsEndRef = useRef<HTMLDivElement>(null)

  const [ loading, setLoading ] = useState(!isNew)

  const [ saving, setSaving ] = useState(false)

  const [ actionLoading, setActionLoading ] = useState<string | null>(null)

  const [ deleteModal, setDeleteModal ] = useState(false)

  const [ name, setName ] = useState('')

  const [ url, setUrl ] = useState('')

  const [ branch, setBranch ] = useState('main')

  const [ status, setStatus ] = useState('stopped')

  const [ commandsText, setCommandsText ] = useState('{}')

  const [ envRows, setEnvRows ] = useState<EnvRow[]>([])

  const [ wsConnected, setWsConnected ] = useState(false)

  const [ logs, setLogs ] = useState<SyncLogEntry[]>([])

  const [ webhookToken, setWebhookToken ] = useState('')

  const webhookUrl = `${Http.base}api/webhook/${numericId}?token=${webhookToken || 'SEU_ACCESS_TOKEN'}`

  async function handleCopyWebhook() {

    try {

      await navigator.clipboard.writeText(webhookUrl)

      toast('success', 'URL copiada!', 2)

    } catch {

      toast('error', 'Não foi possível copiar a URL.', 3)

    }

  }

  useEffect(() => {

    if (isNew || !numericId) return

    async function loadProject() {

      try {

        setLoading(true)

        const [ projectRes, tokenRes ] = await Promise.all([

          Http.get('api/project', { id: numericId }),
          Http.get('api/webhook/token')

        ])

        const { success, data, message } = projectRes

        if (tokenRes?.success && tokenRes?.data?.token) setWebhookToken(String(tokenRes.data.token))

        if (!success || !data) {

          toast('error', message || 'Projeto não encontrado.', 3)

          navigate('/projects')

          return

        }

        setName(data.name || '')

        setUrl(data.url || '')

        setBranch(data.branch || 'main')

        setStatus(data.status || 'stopped')

        setEnvRows(parseEnvsToRows(data.envs))

        setCommandsText(data.commands ? JSON.stringify(data.commands, null, 2) : '{}')

      } catch(error: any) {

        toast('error', error?.message || 'Erro ao carregar projeto.', 3)

      } finally {

        setLoading(false)

      }

    }

    loadProject()

  }, [ isNew, numericId, navigate ])

  useEffect(() => {

    if (isNew || !numericId) return

    const disconnect = syncSocket.connectProject(numericId, {

      onOpen: () => setWsConnected(true),
      onClose: () => setWsConnected(false),
      onHistory: history => setLogs(history),
      onLog: entry => setLogs(prev => [ ...prev, entry ]),
      onStatus: nextStatus => setStatus(nextStatus),

    })

    return () => disconnect()

  }, [ isNew, numericId ])

  useEffect(() => {

    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' })

  }, [ logs ])

  function handleAddEnv() {

    setEnvRows(prev => [ ...prev, { key: '', value: '' } ])

  }

  function handleEnvChange(index: number, field: 'key' | 'value', val: string) {

    setEnvRows(prev => prev.map((item, i) => i === index ? { ...item, [field]: val } : item))

  }

  function handleRemoveEnv(index: number) {

    setEnvRows(prev => prev.filter((_, i) => i !== index))

  }

  async function handleSave() {

    try {

      if(saving) return

      setSaving(true)

      if (!name.trim()) return toast('warning', 'Informe o nome do projeto.', 2)
  
      if (!url.trim()) return toast('warning', 'Informe a URL do repositório.', 2)
  
      let parsedCommands = {}

      if (commandsText.trim()) parsedCommands = JSON.parse(commandsText)

      const payload = {
        id: isNew ? undefined : numericId,
        name: name.trim(),
        url: url.trim(),
        branch: branch.trim() || 'main',
        envs: rowsToEnvs(envRows),
        commands: parsedCommands,
      }

      const { success, data, message } = await Http.post('api/project', payload)

      if (!success) return toast('error', message || 'Não foi possível salvar.', 3)

      toast('success', 'Projeto salvo com sucesso!', 1)

      if (isNew && data?.id) navigate(`/projects/${data.id}`, { replace: true })

    } catch(error: any) {

      toast('error', error?.message || 'Erro ao salvar projeto.', 3)

    } finally {

      setSaving(false)

    }

  }

  async function handleAction(action: 'start' | 'stop' | 'restart') {

    try {

      if (isNew || !numericId || actionLoading) return

      setActionLoading(action)

      const { success, message } = await Http.get(`api/project/${numericId}/${action}`)

      if (!success) return toast('error', message || `Falha ao executar ${action}.`, 3)

      toast('info', message || `Comando ${action} enviado.`, 2)

    } catch(error: any) {

      toast('error', error?.message || `Erro ao executar ${action}.`, 3)

    } finally {

      setActionLoading(null)

    }

  }

  async function handleDelete() {

    try {

      if (isNew || !numericId || actionLoading) return

      setActionLoading('delete')

      const { success, message } = await Http.delete('api/project', { id: numericId })

      if (!success) return toast('error', message || 'Falha ao excluir projeto.', 3)

      toast('success', 'Projeto excluído.', 2)

      navigate('/projects')

    } catch(error: any) {

      toast('error', error?.message || 'Erro ao excluir projeto.', 3)

    } finally {

      setActionLoading(null)

      setDeleteModal(false)

    }

  }

  const badge = resolveStatusBadge(status)

  return (

    <Page>

      <NavBar/>

      <Content tittle={isNew ? 'Novo Projeto' : (name || `Projeto #${numericId}`)}>

        {!isNew && (

          <Card>

            <Card.Header>

              <Text>Ações do Container</Text>

              <Badge variant={badge.variant} dot className="ml-auto">{badge.label}</Badge>

            </Card.Header>

            <Card.Content className="flex flex-row flex-wrap gap-2">

              <Button type="3" icon="play" disabled={Boolean(actionLoading) || loading} onClick={() => handleAction('start')}>Iniciar</Button>

              <Button type="2" icon="rotate-right" disabled={Boolean(actionLoading) || loading} onClick={() => handleAction('restart')}>Reiniciar</Button>

              <Button type="2" icon="xmark" disabled={Boolean(actionLoading) || loading} onClick={() => handleAction('stop')}>Parar</Button>

              <Button type="1" icon="xmark"  className="ml-auto text-indicator-3" classNameIcon="fill-indicator-3" disabled={Boolean(actionLoading) || loading} onClick={() => setDeleteModal(true)}>Excluir</Button>

            </Card.Content>

          </Card>

        )}

          <Card>

            <Card.Header>

              <Text>Configuração</Text>

            </Card.Header>

            <Card.Content>

              <div className="flex flex-col gap-1">

                <Legend>Nome</Legend>

                <Input type="text" value={name} onChange={setName} placeholder="Ex: sync-api" disabled={loading}/>

              </div>

              <div className="flex flex-col gap-1">

                <Legend>URL do Repositório (Git)</Legend>

                <Input type="text" value={url} onChange={setUrl} placeholder="https://github.com/..." disabled={loading}/>

              </div>

              <div className="flex flex-col gap-1">

                <Legend>Branch</Legend>

                <Input type="text" value={branch} onChange={setBranch} placeholder="main" disabled={loading}/>

              </div>

              <div className="flex flex-col gap-1">

                <Legend>Commands (JSON)</Legend>

                <Textarea value={commandsText} onChange={setCommandsText} rows={3} placeholder="{}" disabled={loading}/>

              </div>

            </Card.Content>

            <Card.Footer>

              <Button type="3" icon="check" disabled={saving || loading} onClick={handleSave}>{saving ? 'Salvando...' : 'Salvar'}</Button>

            </Card.Footer>

          </Card>

          <Card>

            <Card.Header>

              <Text>Environments</Text>

              <Button type="2" icon="plus" className="ml-auto" onClick={handleAddEnv}>Adicionar</Button>

            </Card.Header>

            <Card.Content>

              {envRows.length === 0 ? (

                <Legend className="text-2">Nenhuma variável de ambiente configurada.</Legend>

              ) : (

                <div className="flex flex-col gap-2">

                  {envRows.map((row, index) => (

                    <div key={index} className="flex flex-wrap sm:flex-nowrap items-center gap-2">

                      <Input type="text" value={row.key} onChange={val => handleEnvChange(index, 'key', val)} placeholder="CHAVE" className="flex-1 min-w-[7rem]"/>

                      <Input type="text" value={row.value} onChange={val => handleEnvChange(index, 'value', val)} placeholder="VALOR" className="flex-1 min-w-[7rem]"/>

                      <Button type="1" icon="xmark" className="border-none! p-0!" classNameIcon="fill-indicator-3" onClick={() => handleRemoveEnv(index)} aria-label="Remover variável"/>

                    </div>

                  ))}

                </div>

              )}

            </Card.Content>

          </Card>

          {!isNew && (

            <Card>

              <Card.Header>

                <Text>Webhook (Auto-Deploy)</Text>

                <Button type="2" onClick={handleCopyWebhook} className="ml-auto">Copiar URL</Button>

              </Card.Header>

              <Card.Content className="flex flex-col gap-2">

                <Legend>URL do Webhook</Legend>

                <Text className="font-mono text-xs break-all p-2 rounded-lg background-1 border-1">{webhookUrl}</Text>

              </Card.Content>

            </Card>

          )}

          {!isNew && (

            <Card>

              <Card.Header>

                <Text>Logs do Build</Text>

                <div className="flex items-center gap-2 ml-auto">

                  <Badge variant={wsConnected ? 'success' : 'warning'} dot>{wsConnected ? 'conectado' : 'reconectando'}</Badge>

                  <Button type="1" onClick={() => setLogs([])}>Limpar</Button>

                </div>

              </Card.Header>

              <Card.Content className="w-full h-64 overflow-y-auto rounded-t-none rounded-xl border-1 background-1 p-3 font-mono text-xs flex flex-col gap-1">

                {logs.length === 0 ? (

                  <Legend className="text-2">Aguardando logs do build / execução...</Legend>

                ) : (

                  logs.map((entry, idx) => (

                    <div key={idx} className={entry.stream === 'stderr' ? 'text-[var(--indicator-3)] break-all' : entry.stream === 'system' ? 'text-[var(--indicator-4)] break-all' : 'text-1 break-all'}>

                      {entry.type === 'status' ? `[status] ${entry.status}` : entry.message}

                    </div>

                  ))

                )}

                <div ref={logsEndRef}/>

              </Card.Content>

            </Card>

          )}

      </Content>

      <Modal isOpen={deleteModal} onClose={() => setDeleteModal(false)}>

        <Modal.Header>

          <Subtittle>Excluir projeto</Subtittle>

          <Button type="1" icon="xmark" className="border-none! p-0! ml-auto items-center justify-center" onClick={() => setDeleteModal(false)} aria-label="Fechar"/>

        </Modal.Header>

        <Modal.Content>

          <Text>{`Tem certeza que deseja excluir "${name}" e remover o container?`}</Text>

        </Modal.Content>

        <Modal.Footer>

          <Button type="2" onClick={() => setDeleteModal(false)}>Cancelar</Button>

          <Button type="3" icon="xmark" onClick={handleDelete} disabled={actionLoading === 'delete'}>Excluir</Button>

        </Modal.Footer>

      </Modal>

      <TabBar/>

    </Page>

  )

}
