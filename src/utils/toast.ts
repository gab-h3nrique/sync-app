import JS from './JS'

export type ToastType = 'success' | 'warning' | 'error' | 'info'

export interface ToastItem {

    id: string
    type: ToastType
    title: string
    message: string
    duration: number

}

type ToastListener = (items: ToastItem[]) => void

const TOAST_DEFAULTS: Record<ToastType, { title: string, message: string }> = {

    success: {
        title: 'Sucesso',
        message: 'Operação realizada com sucesso.'
    },

    warning: {
        title: 'Atenção',
        message: 'Verifique os dados informados.'
    },

    error: {
        title: 'Erro',
        message: 'Não foi possível concluir a operação.'
    },

    info: {
        title: 'Observação',
        message: 'Informação importante.'
    }

}

function factory() {

    let items: ToastItem[] = []

    const listeners = new Set<ToastListener>()

    function notify() {

        const snapshot = [ ...items ]

        listeners.forEach(listener => listener(snapshot))

    }

    function push(type: ToastType = 'info', message?: string, time: number = 1) {

        const resolvedType: ToastType = TOAST_DEFAULTS[type] ? type : 'info'

        const defaults = TOAST_DEFAULTS[resolvedType]

        const seconds = Number(time) > 0 ? Number(time) : 1

        const item: ToastItem = {

            id: JS.UUID(),
            type: resolvedType,
            title: defaults.title,
            message: message || defaults.message,
            duration: seconds * 3000

        }

        items = [ ...items, item ]

        notify()

        return item.id

    }

    function dismiss(id: string) {

        if (!id) return

        items = items.filter(item => item.id !== id)

        notify()

    }

    function clear() {

        items = []

        notify()

    }

    function subscribe(listener: ToastListener) {

        listeners.add(listener)

        listener([ ...items ])

        return () => {

            listeners.delete(listener)

        }

    }

    return Object.assign(push, {

        success: (message?: string, time?: number) => push('success', message, time),
        warning: (message?: string, time?: number) => push('warning', message, time),
        error: (message?: string, time?: number) => push('error', message, time),
        info: (message?: string, time?: number) => push('info', message, time),
        dismiss,
        clear,
        subscribe

    })

}

const toast = factory()

export default toast
