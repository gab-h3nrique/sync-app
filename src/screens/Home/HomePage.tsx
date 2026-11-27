import React, { useCallback, useEffect, useRef, useState } from 'react'
import Chart from 'react-apexcharts'
import Page from '../../components/layout/Page'
import NavBar from '../../components/layout/NavBar'
import Content from '../../components/layout/Content'
import TabBar from '../../components/layout/TabBar'
import Card from '../../components/elements/Card'
import Subtittle from '../../components/elements/Subtittle'
import Text from '../../components/elements/Text'
import Legend from '../../components/elements/Legend'
import Badge from '../../components/elements/Badge'
import Button from '../../components/elements/Button'
import Table, { type TableColumn } from '../../components/elements/Table'
import Http from '../../core/Http'
import toast from '../../utils/toast'

interface ContainerStat {

  name: string
  cpu: string
  memUsage: string
  memPerc: string
  netIO: string
  blockIO: string
  pids: string

}

interface SystemOverview {

  host: {
    hostname: string
    platform: string
    arch: string
    uptimeSeconds: number
  }
  cpu: {
    model: string
    threads: number
    usagePercent: number
    temperatureCelsius: number | null
  }
  memory: {
    totalBytes: number
    usedBytes: number
    freeBytes: number
    percent: number
  }
  disk: {
    totalBytes: number
    usedBytes: number
    freeBytes: number
    percent: number
    mount: string
  }
  containers: ContainerStat[]

}

interface HistoryPoint {

  label: string
  cpu: number
  memory: number

}

const MAX_HISTORY = 20

function formatBytes(bytes?: number): string {

  const val = Number(bytes) || 0

  if (val <= 0) return '0 B'

  const units = [ 'B', 'KB', 'MB', 'GB', 'TB' ]

  const idx = Math.min(units.length - 1, Math.floor(Math.log(val) / Math.log(1024)))

  return `${(val / Math.pow(1024, idx)).toFixed(idx >= 3 ? 1 : 0)} ${units[idx]}`

}

function formatUptime(seconds?: number): string {

  const total = Math.floor(Number(seconds) || 0)

  const days = Math.floor(total / 86400)

  const hours = Math.floor((total % 86400) / 3600)

  const mins = Math.floor((total % 3600) / 60)

  if (days > 0) return `${days}d ${hours}h ${mins}m`

  if (hours > 0) return `${hours}h ${mins}m`

  return `${mins}m`

}

export default function HomePage() {

  const [ overview, setOverview ] = useState<SystemOverview | null>(null)

  const [ history, setHistory ] = useState<HistoryPoint[]>([])

  const [ loading, setLoading ] = useState(false)

  const loadingRef = useRef(false)

  const loadStats = useCallback(async (silent: boolean = false) => {

    try {

      if (loadingRef.current) return

      loadingRef.current = true

      if (!silent) setLoading(true)

      const { success, data, message } = await Http.get('api/system')

      if (!success || !data) {

        if (!silent) toast('error', message || 'Não foi possível carregar os dados do servidor.', 3)

        return

      }

      setOverview(data)

      const now = new Date()

      const label = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })

      setHistory(prev => [
        ...prev.slice(-(MAX_HISTORY - 1)),
        {
          label,
          cpu: Number(data.cpu?.usagePercent) || 0,
          memory: Number(data.memory?.percent) || 0,
        },
      ])

    } catch(error: any) {

      if (!silent) toast('error', error?.message || 'Erro ao consultar métricas do servidor.', 3)

    } finally {

      loadingRef.current = false

      if (!silent) setLoading(false)

    }

  }, [])

  useEffect(() => {

    loadStats(false)

    const timer = setInterval(() => loadStats(true), 5000)

    return () => clearInterval(timer)

  }, [ loadStats ])

  const lineOptions: ApexCharts.ApexOptions = {
    chart: {
      toolbar: { show: false },
      animations: { enabled: false },
      background: 'transparent',
    },
    stroke: { curve: 'smooth', width: 2 },
    dataLabels: { enabled: false },
    xaxis: {
      categories: history.map(item => item.label),
      labels: { style: { colors: '#9ca3af', fontSize: '11px' } },
    },
    yaxis: {
      min: 0,
      max: 100,
      labels: {
        style: { colors: '#9ca3af', fontSize: '11px' },
        formatter: val => `${val}%`,
      },
    },
    grid: { borderColor: 'rgba(156, 163, 175, 0.15)' },
    legend: { labels: { colors: '#9ca3af' } },
    tooltip: { theme: 'dark' },
    colors: [ '#3b82f6', '#10b981' ],
  }

  const lineSeries = [
    { name: 'CPU (%)', data: history.map(item => item.cpu) },
    { name: 'RAM (%)', data: history.map(item => item.memory) },
  ]

  const donutOptions = (labels: string[], colors: string[]): ApexCharts.ApexOptions => ({
    chart: { background: 'transparent' },
    labels,
    colors,
    legend: { position: 'bottom', labels: { colors: '#9ca3af' } },
    dataLabels: { enabled: true },
    stroke: { show: false },
    tooltip: { theme: 'dark' },
  })

  const containerColumns: TableColumn<ContainerStat>[] = [
    {
      key: 'name',
      label: 'Container',
      render: row => <Text className="font-bold text-1 whitespace-nowrap">{row.name}</Text>,
    },
    {
      key: 'cpu',
      label: 'CPU',
      render: row => <Badge variant="default">{row.cpu}</Badge>,
    },
    {
      key: 'memUsage',
      label: 'Memória',
      render: row => <Legend className="text-2 whitespace-nowrap">{`${row.memUsage} (${row.memPerc})`}</Legend>,
    },
    {
      key: 'netIO',
      label: 'Rede (I/O)',
      render: row => <Legend className="text-2 whitespace-nowrap">{row.netIO}</Legend>,
    },
    {
      key: 'pids',
      label: 'PIDs',
      render: row => <Legend className="text-2">{row.pids}</Legend>,
    },
  ]

  const cpuPercent = overview?.cpu?.usagePercent ?? 0
  const memPercent = overview?.memory?.percent ?? 0
  const diskPercent = overview?.disk?.percent ?? 0
  const temp = overview?.cpu?.temperatureCelsius

  return (

    <Page>

      <NavBar/>

      <Content tittle="Servidor">

        <div className="flex items-center justify-between gap-2 flex-wrap">

          <Legend className="text-2">
            {overview ? `${overview.host.hostname} • ${overview.host.platform}/${overview.host.arch} • Uptime ${formatUptime(overview.host.uptimeSeconds)}` : 'Carregando informações do host...'}
          </Legend>

          <Button type="2" icon="rotate-right" disabled={loading} onClick={() => loadStats(false)}>Atualizar</Button>

        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">

          <Card>

            <Card.Content className="gap-1">

              <Legend className="text-2">Processador</Legend>

              <Subtittle>{`${cpuPercent}%`}</Subtittle>

              <Legend className="text-2 truncate">{overview ? `${overview.cpu.threads} threads • ${overview.cpu.model}` : '—'}</Legend>

            </Card.Content>

          </Card>

          <Card>

            <Card.Content className="gap-1">

              <Legend className="text-2">Memória RAM</Legend>

              <Subtittle>{`${memPercent}%`}</Subtittle>

              <Legend className="text-2">{overview ? `${formatBytes(overview.memory.usedBytes)} / ${formatBytes(overview.memory.totalBytes)}` : '—'}</Legend>

            </Card.Content>

          </Card>

          <Card>

            <Card.Content className="gap-1">

              <Legend className="text-2">Armazenamento</Legend>

              <Subtittle>{`${diskPercent}%`}</Subtittle>

              <Legend className="text-2">{overview ? `${formatBytes(overview.disk.usedBytes)} / ${formatBytes(overview.disk.totalBytes)}` : '—'}</Legend>

            </Card.Content>

          </Card>

          <Card>

            <Card.Content className="gap-1">

              <Legend className="text-2">Temperatura</Legend>

              <Subtittle>{temp !== null && temp !== undefined ? `${temp}°C` : 'N/A'}</Subtittle>

              <Legend className="text-2">{temp !== null && temp !== undefined ? 'Sensor térmico do host' : 'Sensor indisponível no host'}</Legend>

            </Card.Content>

          </Card>

        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">

          <Card className="lg:col-span-2">

            <Card.Header>

              <Subtittle>Uso em tempo real (CPU & RAM)</Subtittle>

            </Card.Header>

            <Card.Content>

              <Chart type="area" height={240} options={lineOptions} series={lineSeries}/>

            </Card.Content>

          </Card>

          <Card>

            <Card.Header>

              <Subtittle>Memória & Disco</Subtittle>

            </Card.Header>

            <Card.Content className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">

              <div>

                <Legend className="text-2 text-center mb-1">RAM (GB)</Legend>

                <Chart
                  type="donut"
                  height={160}
                  options={donutOptions([ 'Usada', 'Livre' ], [ '#10b981', '#374151' ])}
                  series={[
                    Number(((overview?.memory?.usedBytes || 0) / 1073741824).toFixed(2)),
                    Number(((overview?.memory?.freeBytes || 0) / 1073741824).toFixed(2)),
                  ]}
                />

              </div>

              <div>

                <Legend className="text-2 text-center mb-1">{`Disco (${overview?.disk?.mount || '/'}) (GB)`}</Legend>

                <Chart
                  type="donut"
                  height={160}
                  options={donutOptions([ 'Usado', 'Livre' ], [ '#f59e0b', '#374151' ])}
                  series={[
                    Number(((overview?.disk?.usedBytes || 0) / 1073741824).toFixed(2)),
                    Number(((overview?.disk?.freeBytes || 0) / 1073741824).toFixed(2)),
                  ]}
                />

              </div>

            </Card.Content>

          </Card>

        </div>

        <Card>

          <Card.Header>

            <Subtittle>Consumo dos Containers</Subtittle>

            <Badge variant="default" className="ml-auto">{`${overview?.containers?.length || 0} ativos`}</Badge>

          </Card.Header>

          <Card.Content>

            <Table
              columns={containerColumns}
              data={overview?.containers || []}
              emptyText={loading ? 'Consultando containers...' : 'Nenhum container em execução no momento.'}
            />

          </Card.Content>

        </Card>

      </Content>

      <TabBar/>

    </Page>

  )

}
