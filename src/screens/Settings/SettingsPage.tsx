import React, { useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import Page from '../../components/layout/Page'
import NavBar from '../../components/layout/NavBar'
import Content from '../../components/layout/Content'
import TabBar from '../../components/layout/TabBar'
import Card from '../../components/elements/Card'
import Subtittle from '../../components/elements/Subtittle'
import Legend from '../../components/elements/Legend'
import Text from '../../components/elements/Text'
import Input from '../../components/elements/Input'
import Badge, { type BadgeVariant } from '../../components/elements/Badge'
import Button from '../../components/elements/Button'
import Storage from '../../core/Storage'
import Http from '../../core/Http'
import toast from '../../utils/toast'

function resolveRoleBadge(role?: number): { label: string, variant: BadgeVariant } {

  const r = Number(role)

  if (r === 100) return { label: 'Admin', variant: 'success' }

  if (r === 200) return { label: 'Supervisor', variant: 'warning' }

  return { label: 'Membro', variant: 'default' }

}

export default function SettingsPage() {

  const navigate = useNavigate()

  const fileInputRef = useRef<HTMLInputElement>(null)

  const user = Storage.get('user')

  const isAdmin = Number(user?.role) === 100

  const roleBadge = resolveRoleBadge(user?.role)

  const [ currentPassword, setCurrentPassword ] = useState('')

  const [ newPassword, setNewPassword ] = useState('')

  const [ confirmPassword, setConfirmPassword ] = useState('')

  const [ passwordLoading, setPasswordLoading ] = useState(false)

  const [ backupLoading, setBackupLoading ] = useState(false)

  function handleLogout() {

    Storage.remove('token')

    Storage.remove('user')

    navigate('/login', { replace: true })

  }

  async function handleChangePassword() {

    if (passwordLoading) return

    if (!currentPassword || !newPassword || !confirmPassword) return toast('error', 'Preencha todos os campos de senha.', 3)

    if (newPassword !== confirmPassword) return toast('error', 'A confirmação da nova senha não confere.', 3)

    try {

      setPasswordLoading(true)

      const { success, message } = await Http.post('api/auth/password', { currentPassword, newPassword })

      if (!success) return toast('error', message || 'Não foi possível alterar a senha.', 3)

      toast('success', message || 'Senha alterada com sucesso.', 2)

      setCurrentPassword('')

      setNewPassword('')

      setConfirmPassword('')

    } catch(error: any) {

      toast('error', error?.message || 'Erro ao alterar a senha.', 3)

    } finally {

      setPasswordLoading(false)

    }

  }

  async function handleExportProjects() {

    if (backupLoading) return

    try {

      setBackupLoading(true)

      const { success, data, message } = await Http.get('api/project/export')

      if (!success) return toast('error', message || 'Não foi possível exportar os projetos.', 3)

      const blob = new Blob([ JSON.stringify(data ?? [], null, 2) ], { type: 'application/json' })

      const url = URL.createObjectURL(blob)

      const link = document.createElement('a')

      link.href = url

      link.download = 'sync-projects-backup.json'

      document.body.appendChild(link)

      link.click()

      document.body.removeChild(link)

      URL.revokeObjectURL(url)

      toast('success', 'Backup exportado com sucesso.', 2)

    } catch(error: any) {

      toast('error', error?.message || 'Erro ao exportar projetos.', 3)

    } finally {

      setBackupLoading(false)

    }

  }

  async function handleImportFile(event: React.ChangeEvent<HTMLInputElement>) {

    const file = event.target.files?.[0]

    event.target.value = ''

    if (!file || backupLoading) return

    try {

      setBackupLoading(true)

      const raw = await file.text()

      const parsed = JSON.parse(raw)

      const projects = Array.isArray(parsed) ? parsed : parsed?.projects || parsed?.data

      if (!Array.isArray(projects)) return toast('error', 'Arquivo JSON inválido para importação.', 3)

      const { success, message } = await Http.post('api/project/import', { projects })

      if (!success) return toast('error', message || 'Não foi possível importar os projetos.', 3)

      toast('success', message || 'Projetos importados com sucesso.', 2)

    } catch(error: any) {

      toast('error', error?.message || 'Erro ao importar arquivo JSON.', 3)

    } finally {

      setBackupLoading(false)

    }

  }

  return (

    <Page>

      <NavBar/>

      <Content tittle="Configurações">

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full">

          <Card className="p-4 gap-4">

            <div className="flex items-center justify-between gap-2">

              <Subtittle>Conta & Sessão</Subtittle>

              <Badge variant={roleBadge.variant} dot>{roleBadge.label}</Badge>

            </div>

            <div className="flex flex-col gap-3">

              <div className="flex flex-col gap-1">

                <Legend>Nome</Legend>

                <Text>{user?.name || 'Usuário'}</Text>

              </div>

              <div className="flex flex-col gap-1">

                <Legend>E-mail</Legend>

                <Text>{user?.email || '—'}</Text>

              </div>

              <div className="flex flex-col gap-1">

                <Legend>API Base</Legend>

                <Text className="break-all">{Http.base}</Text>

              </div>

            </div>

            <div className="flex justify-end pt-2">

              <Button type={1} icon="logout" onClick={handleLogout}>Sair</Button>

            </div>

          </Card>

          <Card className="p-4 gap-4">

            <Subtittle>Alterar Senha</Subtittle>

            <div className="flex flex-col gap-3">

              <div className="flex flex-col gap-1">

                <Legend>Senha atual</Legend>

                <Input type="password" value={currentPassword} onChange={setCurrentPassword} placeholder="Senha atual"/>

              </div>

              <div className="flex flex-col gap-1">

                <Legend>Nova senha</Legend>

                <Input type="password" value={newPassword} onChange={setNewPassword} placeholder="Nova senha"/>

              </div>

              <div className="flex flex-col gap-1">

                <Legend>Confirmar nova senha</Legend>

                <Input type="password" value={confirmPassword} onChange={setConfirmPassword} onEnter={handleChangePassword} placeholder="Confirmar nova senha"/>

              </div>

            </div>

            <div className="flex justify-end pt-2">

              <Button type="2" icon="check" onClick={handleChangePassword} disabled={passwordLoading}>Alterar Senha</Button>

            </div>

          </Card>

          <Card className="p-4 gap-4">

            <Subtittle>Backup de Projetos</Subtittle>

            <Text className="text-2">Exporte ou importe a configuração dos seus projetos em formato JSON.</Text>

            <input ref={fileInputRef} type="file" accept=".json" className="hidden" onChange={handleImportFile}/>

            <div className="flex flex-wrap gap-2 pt-2">

              <Button type="2" onClick={handleExportProjects} disabled={backupLoading}>Exportar JSON</Button>

              <Button type="1" onClick={() => fileInputRef.current?.click()} disabled={backupLoading}>Importar JSON</Button>

            </div>

          </Card>

          <Card className="p-4 gap-4">

            <Subtittle>Atalhos</Subtittle>

            <div className="flex flex-wrap gap-2">

              <Button type={1} icon="bars" onClick={() => navigate('/projects')}>Projetos</Button>

              {isAdmin && <Button type={1} icon="user" onClick={() => navigate('/users')}>Usuários</Button>}

              <Button type={1} onClick={() => navigate('/elements')}>Elementos</Button>

              <Button type={1} onClick={() => navigate('/icons')}>Ícones</Button>

            </div>

          </Card>

        </div>

      </Content>

      <TabBar/>

    </Page>

  )

}
