import { useLocation, useNavigate } from 'react-router'
import Button from '../elements/Button'
import Subtittle from '../elements/Subtittle'
import Storage from '../../core/Storage'
import Svg from '../elements/Svg'

export default function NavBar() {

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

        <nav className={NAVBAR_CLASS}>

            <div className="flex items-center justify-center gap-2 min-w-0 w-full  mb-10">

                <Subtittle className="cursor-pointer" onClick={() => navigate('/')}>Sync</Subtittle>

            </div>

            <NavbarItem icon="house" label="Início" active={isActive('/')} onClick={() => navigate('/')}/>

            <NavbarItem icon="bars" label="Projetos" active={isActive('/projects')} onClick={() => navigate('/projects')}/>

            {isAdmin && <NavbarItem icon="user" label="Usuários" active={isActive('/users')} onClick={() => navigate('/users')}/>}

            <NavbarItem icon="circle-exclamation" label="Falhas" active={isActive('/fails')} onClick={() => navigate('/fails')}/>

            <NavbarItem icon="gears" label="Configurações" active={isActive('/settings')} onClick={() => navigate('/settings')}/>

            <div className="flex-1"/>

            <NavbarItem icon="logout" label="Sair" onClick={handleLogout}/>

        </nav>

    )

}

function NavbarItem({ icon, label, active = false, onClick }: { icon: string, label: string, active?: boolean, onClick: () => void }) {

    const activeClass = active ? 'opacity-100' : 'opacity-70 hover:opacity-100'

    const iconClass = active ? 'fill-color-1' : 'fill-1'

    const labelClass = active ? 'text-color-1' : ''

    return (

        <div className={`button-effect flex justify-start gap-2 px-2 min-w-0 cursor-pointer rounded-lg p-2 ${activeClass}`} onClick={onClick}>

            <Svg name={icon} className={`${iconClass} h-6 w-6`}/>

            <Subtittle className={`truncate opacity-0 group-hover:opacity-100 duration-300 ${labelClass}`}>{label}</Subtittle>

        </div>

    )

}

const NAVBAR_CLASS = 'navbar-component group flex flex-col p-3 gap-3 items-start gradient overflow-hidden border-1 w-[72px] hover:w-[15rem]! background-2 transition-all duration-300 ease-in-out'