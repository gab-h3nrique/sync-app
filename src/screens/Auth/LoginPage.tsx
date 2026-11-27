import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import Page from '../../components/layout/Page'
import Content from '../../components/layout/Content'
import Card from '../../components/elements/Card'
import Tittle from '../../components/elements/Tittle'
import Legend from '../../components/elements/Legend'
import Input from '../../components/elements/Input'
import Button from '../../components/elements/Button'
import Http from '../../core/Http'
import Storage from '../../core/Storage'
import toast from '../../utils/toast'

export default function LoginPage() {

  const navigate = useNavigate()

  const [ email, setEmail ] = useState('')

  const [ password, setPassword ] = useState('')

  const [ loading, setLoading ] = useState(false)

  useEffect(() => {

    const token = Storage.get('token')

    if (token) navigate('/projects', { replace: true })

  }, [ navigate ])

  async function handleLogin() {

    try {

      if (loading) return

      setLoading(true)

      if (!email.trim()) return toast('warning', 'Informe o e-mail.', 2)

      if (!password) return toast('warning', 'Informe a senha.', 2)

      const { success, data, message } = await Http.post('api/auth/login', {
        email: email.trim(),
        password,
      })

      if (!success || !data?.token) return toast('error', message || 'Credenciais inválidas.', 3)

      Storage.set('token', data.token)

      Storage.set('user', data.user)

      toast('success', 'Login realizado com sucesso!', 2)

      navigate('/projects', { replace: true })

    } catch(error: any) {

      toast('error', error?.message || 'Erro ao fazer login.', 3)

    } finally {

      setLoading(false)

    }

  }

  return (

    <Page>

      <Content className="flex justify-center items-center">

        <Card className="w-full max-w-sm">

          <Card.Content>

            <Tittle>Sync</Tittle>

            <Legend className="text-2">Entre com seu usuário para acessar o painel.</Legend>

            <div className="flex flex-col gap-1">

              <Legend>E-mail</Legend>

              <Input type="email" value={email} onChange={setEmail} onEnter={handleLogin} placeholder="seu@email.com" disabled={loading}/>

            </div>

            <div className="flex flex-col gap-1">

              <Legend>Senha</Legend>

              <Input type="password" value={password} onChange={setPassword} onEnter={handleLogin} placeholder="••••••••" disabled={loading}/>

            </div>

          </Card.Content>

          <Card.Footer>

            <Button type="3" icon={loading ? 'spinner' : 'chevron-right'} className="w-full justify-center" onClick={handleLogin} disabled={loading}>{loading ? 'Entrando...' : 'Entrar'}</Button>

          </Card.Footer>

        </Card>

      </Content>

    </Page>

  )

}
