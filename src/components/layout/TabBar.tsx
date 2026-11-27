import type React from 'react'
import { useLocation, useNavigate } from 'react-router'
import Storage from '../../core/Storage'
import Legend from '../elements/Legend'
import Svg from '../elements/Svg'

interface Props extends React.ComponentProps<'nav'> {
    className?: string
}

interface ItemProps {
    icon: string
    label: string
    active?: boolean
    onClick: () => void
}

export default function TabBar({ className = '', ...rest }: Props) {

    const navigate = useNavigate()

    const { pathname } = useLocation()

    const user = Storage.get('user')

    const isAdmin = Number(user?.role) === 100

    function isActive(path: string) {

        if (path === '/') return pathname === '/'

        return pathname === path || pathname.startsWith(`${path}/`)

    }

    function handleLogout() {

        Storage.remove('token')

        Storage.remove('user')

        navigate('/login', { replace: true })

    }

    return (

        <nav {...rest} className={`${TABBAR_CLASS} ${className}`}>

            <TabBarItem icon="house" label="Início" active={isActive('/')} onClick={() => navigate('/')} />

            <TabBarItem icon="bars" label="Projetos" active={isActive('/projects')} onClick={() => navigate('/projects')} />

            {isAdmin && <TabBarItem icon="user" label="Usuários" active={isActive('/users')} onClick={() => navigate('/users')} />}

            <TabBarItem icon="circle-exclamation" label="Falhas" active={isActive('/fails')} onClick={() => navigate('/fails')} />

            <TabBarItem icon="gears" label="Configurações" active={isActive('/settings')} onClick={() => navigate('/settings')} />

            <TabBarItem icon="logout" label="Sair" onClick={handleLogout} />

        </nav>

    )

}

function TabBarItem({ icon, label, active = false, onClick }: ItemProps) {

    const activeClass = active ? 'opacity-100' : 'opacity-70 hover:opacity-100'

    const iconClass = active ? 'fill-color-1' : 'fill-1'

    const labelClass = active ? 'text-color-1' : ''

    return (

        <div className={`button-effect flex flex-1 flex-col items-center justify-center gap-1 px-2 py-1 min-w-0 cursor-pointer rounded-lg transition-all ${activeClass}`} onClick={onClick}>

            <Svg name={icon} className={`${iconClass} h-5 w-5 shrink-0`} />

            <Legend className={`w-full truncate text-center ${labelClass}`}>{label}</Legend>

        </div>

    )

}

const TABBAR_CLASS = 'tabbar-component background-2 p-2 gap-2 h-16 w-full gradient border-1 border-x-0! border-b-0! flex items-center justify-around'
