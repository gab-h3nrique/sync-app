import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import JS from '../../utils/JS'
import Svg from './Svg'
import Text from './Text'
import Subtittle from './Subtittle'
import Button from './Button'
import Hr from './Hr'

export interface ActionOption {

    label: string
    description?: string
    icon?: string
    danger?: boolean
    disabled?: boolean
    onClick: () => void

}

interface ActionProps {

    isOpen: boolean
    onClose: () => void
    onOpen?: () => void
    title?: string
    options?: ActionOption[]
    closeOnSelect?: boolean
    className?: string
    children?: React.ReactNode

}

interface ActionHeaderProps {

    children: React.ReactNode
    onClose?: () => void
    className?: string

}

interface ActionOptionItemProps {

    label: string
    description?: string
    icon?: string
    danger?: boolean
    disabled?: boolean
    onClick: () => void
    className?: string

}

interface ActionFooterProps {

    children: React.ReactNode
    className?: string

}

function ActionHeader({ children, onClose, className = '' }: ActionHeaderProps) {

    return (

        <div className={`flex items-center justify-between gap-3 mb-4 ${className}`}>

            <div className="flex items-center gap-2 min-w-0">{children}</div>

            {onClose && (

                <Button type="1" icon="xmark" className="border-none! p-0! ml-auto shrink-0 items-center justify-center" onClick={onClose}/>

            )}

        </div>

    )

}

function ActionOptionItem({ label, description, icon, danger = false, disabled = false, onClick, className = '' }: ActionOptionItemProps) {

    function handleClick() {

        if (disabled) return

        onClick()

    }

    return (

        <button type="button" disabled={disabled} onClick={handleClick} className={`w-full flex items-center gap-3 text-left button-effect cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${danger ? 'text-indicator-3' : 'text-1'} ${className}`}>

            {icon && (

                <Svg name={icon} className={`w-5 h-5 shrink-0 ${danger ? 'fill-indicator-3' : 'fill-1'}`}/>

            )}

            <div className="flex flex-col min-w-0 flex-1">

                <Text className={`font-medium truncate ${danger ? 'text-indicator-3!' : 'text-1'}`}>{label}</Text>

                {description && (

                    <Text className="text-2 text-xs truncate">{description}</Text>

                )}

            </div>

            <Svg name="chevron-right" className="w-5 h-5 shrink-0 fill-2"/>

        </button>

    )

}

function ActionFooter({ children, className = '' }: ActionFooterProps) {

    return (

        <div className={`flex items-center justify-end gap-2 ${className}`}>

            {children}

        </div>

    )

}

export default function Action({ isOpen, onOpen, onClose, title, options = [], closeOnSelect = true, className = '', children }: ActionProps) {

    const ID = JS.UUID()

    const DELAY = 300

    const [isMounted, setIsMounted] = useState(false)

    const [isAnimating, setIsAnimating] = useState(false)

    useEffect(() => escape(), [isOpen])

    useLayoutEffect(() => {

        if (isOpen) return open()

        close()

    }, [isOpen])

    function escape() {

        if (!isOpen) return

        const handleKeyDown = (event: KeyboardEvent) => event.key === 'Escape' && close()

        document.addEventListener('keydown', handleKeyDown)

        return () => document.removeEventListener('keydown', handleKeyDown)

    }

    function open() {

        setIsMounted(true)

        setTimeout(() => {

            setIsAnimating(true)

            onOpen?.()

        }, 10)

    }

    function close() {

        setIsAnimating(false)

        setTimeout(() => {

            setIsMounted(false)

            onClose?.()

        }, DELAY)

    }

    const closeClasses = () => 'translate-y-[100vh] pointer-events-none'

    const openClasses = () => 'translate-y-0 opacity-100 pointer-events-auto'

    const modalRoot = document.getElementById('modal-root') || document.body

    if (!isMounted) return null

    function handleSelectOption(option: ActionOption) {

        if (option.disabled) return

        option.onClick()

        if (closeOnSelect) close()

    }

    return createPortal(

        <>

            <div id={`action-backdrop-${ID}`} className={ACTION_BACKDROP_CLASS} onClick={close}></div>

            <article id={`action-${ID}`} className={`${ACTION_CLASS} ${className} ${isAnimating ? openClasses() : closeClasses()}`}>

                {title && (

                    <>
                    
                        <ActionHeader onClose={close}>

                            <Subtittle>{title}</Subtittle>

                        </ActionHeader>

                        <Hr className="mb-4"/>

                    </>

                )}

                <div className="flex flex-col overflow-y-auto">

                    {options.map((option, index) => (

                        <>
                            <ActionOptionItem key={`${option.label}-${index}`} label={option.label} description={option.description} icon={option.icon} danger={option.danger} disabled={option.disabled} onClick={() => handleSelectOption(option)}/>

                            {index < (options.length -1) && <Hr className="my-4"/>}

                        </>

                    ))}

                    {children}

                </div>

            </article>

        </>,

        modalRoot

    )

}

Action.Header = ActionHeader
Action.Option = ActionOptionItem
Action.Footer = ActionFooter

const ACTION_BACKDROP_CLASS = 'fixed inset-0 z-[9998] bg-black/10 backdrop-blur-[2px] transition-opacity duration-300 ease-in-out'
const ACTION_CLASS = 'flex flex-col max-w-[25rem] w-full h-fit p-3 rounded-2xl border-1 shadow-lg transition-transform transition-opacity duration-300 ease-in-out background-2 z-[9999] [@media(max-width:650px)]:rounded-b-none! fixed [@media(min-width:650px)]:top-0 left-0 right-0 bottom-0 m-auto mt-auto'