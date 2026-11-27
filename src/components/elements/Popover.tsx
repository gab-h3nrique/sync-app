// // Popover.tsx
// import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
// import { createPortal } from 'react-dom'

// export interface PopoverProps {
//     isOpen: boolean
//     onClose: () => void
//     triggerRef: React.RefObject<HTMLElement | null>
//     children: React.ReactNode
//     className?: string
//     gap?: number
//     matchTriggerWidth?: boolean // Se true, o popover terá no mínimo a largura do botão
// }

// export function Popover({ isOpen, onClose, triggerRef, children, className = '', gap = 8, matchTriggerWidth = false }: PopoverProps) {

//     const popoverRef = useRef<HTMLDivElement>(null)

//     const [coords, setCoords] = useState<{ top: number; left: number; minWidth?: number } | null>(null)

//     // 1. Calcula a posição medindo REALMENTE o tamanho do elemento renderizado
//     useLayoutEffect(() => {

//         if (!isOpen || !triggerRef.current || !popoverRef.current) return

//         function updatePosition() {

//             const trigger = triggerRef.current!
//             const popover = popoverRef.current!

//             const triggerRect = trigger.getBoundingClientRect()
//             const popoverRect = popover.getBoundingClientRect()

//             const popoverHeight = popoverRect.height
//             const popoverWidth = popoverRect.width

//             // Espaço disponível na tela
//             const spaceBelow = window.innerHeight - triggerRect.bottom
//             const spaceAbove = triggerRect.top
//             const spaceRight = window.innerWidth - triggerRect.left

//             // Lógica Vertical (Cima ou Baixo)
//             const showTop = spaceBelow < popoverHeight && spaceAbove > spaceBelow
//             const top = showTop ? triggerRect.top - popoverHeight - gap : triggerRect.bottom + gap

//             // Lógica Horizontal (Esquerda ou Direita)
//             let left = triggerRect.left
//             if (spaceRight < popoverWidth && triggerRect.right >= popoverWidth) left = triggerRect.right - popoverWidth

//             setCoords({
//                 top: Math.max(8, top), // Garante que não saia do topo da tela
//                 left: Math.max(8, left), // Garante que não saia da esquerda da tela
//                 minWidth: matchTriggerWidth ? triggerRect.width : undefined,
//             })

//         }

//         updatePosition()

//         window.addEventListener('resize', updatePosition)
//         window.addEventListener('scroll', updatePosition, true)

//         return () => {
//             window.removeEventListener('resize', updatePosition)
//             window.removeEventListener('scroll', updatePosition, true)
//         }

//     }, [isOpen, triggerRef, gap, matchTriggerWidth])

//     // 2. Fechar com Click Outside e ESC
//     useEffect(() => {

//         if (!isOpen) return

//         function handleClickOutside(event: MouseEvent) {

//             const target = event.target as Node

//             if (triggerRef.current?.contains(target) || popoverRef.current?.contains(target) ) return
            
//             onClose()

//         }

//         function handleKeyDown(event: KeyboardEvent) {

//             if (event.key === 'Escape') onClose()

//         }

//         document.addEventListener('mousedown', handleClickOutside)
//         document.addEventListener('keydown', handleKeyDown)

//         return () => {
//             document.removeEventListener('mousedown', handleClickOutside)
//             document.removeEventListener('keydown', handleKeyDown)
//         }

//     }, [isOpen, onClose, triggerRef])

//     if (!isOpen) return null

//     const modalRoot = document.getElementById('modal-root') || document.body

//     return createPortal(

//         <article
//             ref={popoverRef}
//             style={{
//                 position: 'fixed',
//                 top: coords ? `${coords.top}px` : '-9999px', // Esconde fora da tela no 1º frame enquanto mede
//                 left: coords ? `${coords.left}px` : '-9999px',
//                 minWidth: coords?.minWidth ? `${coords.minWidth}px` : undefined,
//                 visibility: coords ? 'visible' : 'hidden', // Evita "flicker" de renderização
//             }}
//             className={`z-[9999] ${className}`}
//         >
//             {children}
//         </article>,
//         modalRoot

//     )
// }

// Popover.tsx
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

/**
 * Propriedades do componente Popover.
 *
 * O Popover é posicionado automaticamente em relação ao elemento
 * definido em triggerRef e se adapta ao espaço disponível na tela.
 */
export interface PopoverProps {

    /**
     * Define se o popover está aberto.
     */
    isOpen: boolean

    /**
     * Função chamada para fechar o popover.
     *
     * É executada ao clicar fora do popover ou ao pressionar ESC.
     */
    onClose: () => void

    /**
     * Referência do elemento que será usado como trigger
     * e referência para o posicionamento do popover.
     */
    triggerRef: React.RefObject<HTMLElement | null>

    /**
     * Conteúdo que será renderizado dentro do popover.
     */
    children: React.ReactNode

    /**
     * Classes CSS adicionais aplicadas ao popover.
     *
     * @default ''
     */
    className?: string

    /**
     * Espaçamento em pixels entre o trigger e o popover.
     *
     * O mesmo valor é utilizado quando o popover aparece
     * acima ou abaixo do trigger.
     *
     * @default 8
     */
    gap?: number

    /**
     * Define se o popover terá no mínimo a mesma largura
     * do elemento trigger.
     *
     * @default false
     */
    matchTriggerWidth?: boolean

    /** Posição preferida em relação ao trigger. `auto` prioriza abaixo. */
    position?: 'auto' | 'top' | 'top-center' | 'bottom' | 'bottom-center' | 'left' | 'right'
}

/**
 * `Popover` is a floating container that is positioned relative to a trigger element.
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
 * <Popover
 *     isOpen={isOpen}
 *     onClose={() => setIsOpen(false)}
 *     triggerRef={triggerRef}
 * >
 *     Content
 * </Popover>
 *
 * ```
 *
 * @param isOpen - Defines whether the popover is visible.
 *
 * @param onClose - Function called when the popover should be closed.
 * Called when clicking outside the popover or pressing `Escape`.
 *
 * @param triggerRef - Reference to the element used as the trigger
 * and as the positioning reference for the popover.
 *
 * @param children - Content rendered inside the popover.
 *
 * @param className - Additional CSS classes applied to the popover.
 * @default ''
 *
 * @param gap - Spacing in pixels between the trigger and the popover.
 * @default 8
 *
 * @param matchTriggerWidth - Defines whether the popover should have
 * at least the same width as the trigger element.
 * @default false
 */
export function Popover({ isOpen, onClose, triggerRef, children, className = '', gap = 8, matchTriggerWidth = false, position = 'auto' }: PopoverProps) {

    const popoverRef = useRef<HTMLDivElement>(null)

    const [coords, setCoords] = useState<{ top: number; left: number; minWidth?: number } | null>(null)

    // 1. Calcula a posição medindo REALMENTE o tamanho do elemento renderizado
    useLayoutEffect(() => {

        if (!isOpen || !triggerRef.current || !popoverRef.current) return

        function updatePosition() {

            const trigger = triggerRef.current!
            const popover = popoverRef.current!

            const triggerRect = trigger.getBoundingClientRect()
            const popoverRect = popover.getBoundingClientRect()

            const popoverHeight = popoverRect.height
            const popoverWidth = popoverRect.width

            // Espaço disponível na tela
            const spaceBelow = window.innerHeight - triggerRect.bottom
            const spaceAbove = triggerRect.top
            const spaceRight = window.innerWidth - triggerRect.right
            const spaceLeft = triggerRect.left

            let resolvedPosition = position
            if (resolvedPosition === 'auto') {
                resolvedPosition = spaceBelow >= popoverHeight + gap || spaceBelow >= spaceAbove
                    ? 'bottom'
                    : 'top'
            } else if ((resolvedPosition === 'bottom' || resolvedPosition === 'bottom-center') && spaceBelow < popoverHeight + gap && spaceAbove > spaceBelow) {
                resolvedPosition = resolvedPosition === 'bottom-center' ? 'top-center' : 'top'
            } else if ((resolvedPosition === 'top' || resolvedPosition === 'top-center') && spaceAbove < popoverHeight + gap && spaceBelow > spaceAbove) {
                resolvedPosition = resolvedPosition === 'top-center' ? 'bottom-center' : 'bottom'
            } else if (resolvedPosition === 'right' && spaceRight < popoverWidth + gap && spaceLeft > spaceRight) {
                resolvedPosition = 'left'
            } else if (resolvedPosition === 'left' && spaceLeft < popoverWidth + gap && spaceRight > spaceLeft) {
                resolvedPosition = 'right'
            }

            let top = triggerRect.bottom + gap
            let left = triggerRect.left

            if (resolvedPosition === 'top' || resolvedPosition === 'top-center') top = triggerRect.top - popoverHeight - gap
            if (resolvedPosition === 'left') {
                top = triggerRect.top + (triggerRect.height - popoverHeight) / 2
                left = triggerRect.left - popoverWidth - gap
            }
            if (resolvedPosition === 'right') {
                top = triggerRect.top + (triggerRect.height - popoverHeight) / 2
                left = triggerRect.right + gap
            }
            if (resolvedPosition === 'top' || resolvedPosition === 'bottom' || resolvedPosition === 'top-center' || resolvedPosition === 'bottom-center') {
                left = resolvedPosition.endsWith('-center')
                    ? triggerRect.left + (triggerRect.width - popoverWidth) / 2
                    : triggerRect.left
            }

            setCoords({
                top: Math.max(8, Math.min(top, window.innerHeight - popoverHeight - 8)),
                left: Math.max(8, Math.min(left, window.innerWidth - popoverWidth - 8)),
                minWidth: matchTriggerWidth ? triggerRect.width : undefined,
            })

        }

        updatePosition()

        window.addEventListener('resize', updatePosition)
        window.addEventListener('scroll', updatePosition, true)

        return () => {
            window.removeEventListener('resize', updatePosition)
            window.removeEventListener('scroll', updatePosition, true)
        }

    }, [isOpen, triggerRef, gap, matchTriggerWidth, position])

    // 2. Fechar com Click Outside e ESC
    useEffect(() => {

        if (!isOpen) return

        function handleClickOutside(event: MouseEvent) {

            const target = event.target as Node

            if (triggerRef.current?.contains(target) || popoverRef.current?.contains(target) ) return
            
            onClose()

        }

        function handleKeyDown(event: KeyboardEvent) {

            if (event.key === 'Escape') onClose()

        }

        document.addEventListener('mousedown', handleClickOutside)
        document.addEventListener('keydown', handleKeyDown)

        return () => {
            document.removeEventListener('mousedown', handleClickOutside)
            document.removeEventListener('keydown', handleKeyDown)
        }

    }, [isOpen, onClose, triggerRef])

    if (!isOpen) return null

    const modalRoot = document.getElementById('modal-root') || document.body

    return createPortal(

        <article
            ref={popoverRef}
            onClick={(event) => { if(event.target === event.currentTarget) onClose() }}
            style={{
                position: 'fixed',
                top: coords ? `${coords.top}px` : '-9999px', // Esconde fora da tela no 1º frame enquanto mede
                left: coords ? `${coords.left}px` : '-9999px',
                minWidth: coords?.minWidth ? `${coords.minWidth}px` : undefined,
                visibility: coords ? 'visible' : 'hidden', // Evita "flicker" de renderização
            }}
            className={`z-[9999] ${className}`}
        >
            {children}
        </article>,
        modalRoot

    )
}
