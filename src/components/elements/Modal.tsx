
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import JS from '../../utils/JS'
import Hr from './Hr'

/**
 * Propriedades do componente modal.
 *
 * O modal é posicionado automaticamente em relação ao elemento
 * definido em triggerRef e se adapta ao espaço disponível na tela.
 */
export interface Props {

    /**
     * Define se o modal está aberto.
     */
    isOpen: boolean
    /**
     * Função chamada para fechar o modal
     *
     * É executada ao clicar fora do modal ou ao pressionar ESC.
     */
    onClose?: () => void
    /**
     * Função chamada para abrir o modal.
     *
     * É executada ao clicar no elemento de trigger.
     */
    onOpen?: () => void
    /**
     * Conteúdo que será renderizado dentro do modal.
     */
    children: React.ReactNode

    /**
     * Classes CSS adicionais aplicadas ao modal.
     *
     * @default ''
     */
    className?: string

}

export interface SectionProps extends React.HTMLAttributes<HTMLElement> {

    children?: React.ReactNode
    className?: string

}

/**
 * `modal` is a floating container that is positioned relative to a trigger element.
 *
 * It automatically calculates the best position based on the available space
 * in the viewport, displaying itself above or below the trigger when necessary.
 *
 * ```tsx
 *
 * const triggerRef = useRef<HTMLButtonElement>(null)
 *
 * <button ref={triggerRef} onClick={() => setIsOpen(true)}>
 *     Open
 * </button>
 *
 * <modal
 *     isOpen={isOpen}
 *     onClose={() => setIsOpen(false)}
 *     triggerRef={triggerRef}
 * >
 *     Content
 * </modal>
 *
 * ```
 *
 * @param isOpen - Defines whether the modal is visible.
 *
 * @param onOpen - Function called when the modal should be opened.
 * Called when clicking the trigger element.
 *
 * @param onClose - Function called when the modal should be closed.
 * Called when clicking outside the modal or pressing `Escape`.
 *
 * @param children - Content rendered inside the modal.
 *
 * @param className - Additional CSS classes applied to the modal.
 * @default ''
 *
 */
function Modal({ isOpen, onOpen, onClose, children, className = '', ...rest}: Props) {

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

    return createPortal(

        <>

            <div id={`backdrop-${ID}`} className={MODAL_BACKDROP_CLASS} onClick={close}></div>

            <article id={`modal-${ID}`} className={`${MODAL_CLASS} ${className} ${isAnimating ? openClasses() : closeClasses()}`}>

                {children}

            </article>

        </>,

        modalRoot

    )
}

export function ModalHeader({ children, className = '', ...rest }: SectionProps) {

    return (

        <>
            <header {...rest} className={`${MODAL_HEADER_CLASS} ${className}`}>

                {children}

            </header>

            <Hr/>
        </>


    )

}

export function ModalContent({ children, className = '', ...rest }: SectionProps) {

    return (

        <div {...rest} className={`${MODAL_CONTENT_CLASS} ${className}`}>

            {children}

        </div>

    )

}

export function ModalFooter({ children, className = '', ...rest }: SectionProps) {

    return (

        <>
            <Hr/>

            <footer {...rest} className={`${MODAL_FOOTER_CLASS} ${className}`}>

                {children}

            </footer>
        </>

    )

}

const ModalCompound = Object.assign(Modal, {

    Header: ModalHeader,
    Content: ModalContent,
    Footer: ModalFooter

})

export default ModalCompound

const MODAL_BACKDROP_CLASS = 'flex w-screen h-screen bg-black/10 backdrop-blur-[2px] absolute top-0 left-0 bottom-0 right-0 m-auto'
const MODAL_CLASS = 'flex flex-col max-w-[30rem] w-fit h-fit max-h-[92dvh] rounded-2xl border-1 shadow-lg transition-transform transition-opacity duration-300 ease-in-out background-2 z-[9999] absolute top-0 left-0 right-0 bottom-0 m-auto'
const MODAL_HEADER_CLASS = 'flex flex-wrap-reverse w-full shrink-0 items-center justify-start gap-3 p-3'
const MODAL_CONTENT_CLASS = 'flex flex-col flex-1 min-h-0 w-full max-h-[35rem] overflow-y-auto overflow-x-hidden p-3'
const MODAL_FOOTER_CLASS = 'flex flex-wrap w-full shrink-0 items-center justify-end gap-2 p-3'