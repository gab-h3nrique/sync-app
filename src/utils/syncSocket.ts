import Storage from '../core/Storage'

export interface SyncLogEntry {

    type: 'log' | 'status'
    projectId: number
    stream?: 'stdout' | 'stderr' | 'system'
    message?: string
    status?: string
    timestamp: string

}

export interface SyncSocketHandlers {

    onHistory?: (logs: SyncLogEntry[]) => void
    onLog?: (entry: SyncLogEntry) => void
    onStatus?: (status: string, entry: SyncLogEntry) => void
    onOpen?: () => void
    onClose?: () => void

}

function factory() {

    function resolveWsUrl(projectId: number): string {

        const defaultApiUrl = typeof window !== 'undefined'
            ? `${window.location.protocol}//${window.location.hostname}:3000`
            : 'http://localhost:3000'

        const apiBase = (import.meta.env.VITE_APP_URL_API || defaultApiUrl).replace(/\/+$/, '')

        const wsBase = apiBase.replace(/^http:/i, 'ws:').replace(/^https:/i, 'wss:')

        const token = Storage.get('token') || ''

        return `${wsBase}/?projectId=${projectId}&token=${encodeURIComponent(token)}`

    }

    function connectProject(projectId: number, handlers: SyncSocketHandlers) {

        if (!projectId) return () => {}

        let closedManually = false

        let socket: WebSocket | null = null

        let reconnectTimer: ReturnType<typeof setTimeout> | null = null

        function open() {

            if (closedManually) return

            socket = new WebSocket(resolveWsUrl(projectId))

            socket.onopen = () => {

                if (socket && socket.readyState === WebSocket.OPEN) {

                    socket.send(JSON.stringify({ type: 'subscribe', projectId }))

                }

                if (handlers.onOpen) handlers.onOpen()

            }

            socket.onmessage = event => {

                try {

                    const data = JSON.parse(event.data)

                    if (data.type === 'history' && Array.isArray(data.logs)) {

                        if (handlers.onHistory) handlers.onHistory(data.logs)

                        return

                    }

                    if (data.type === 'log' && handlers.onLog) handlers.onLog(data)

                    if (data.type === 'status' && handlers.onStatus) handlers.onStatus(data.status, data)

                } catch {

                    // Ignore malformed messages

                }

            }

            socket.onclose = () => {

                if (handlers.onClose) handlers.onClose()

                if (closedManually) return

                reconnectTimer = setTimeout(open, 2500)

            }

            socket.onerror = () => {

                socket?.close()

            }

        }

        open()

        return () => {

            closedManually = true

            if (reconnectTimer) clearTimeout(reconnectTimer)

            socket?.close()

        }

    }

    return {

        connectProject,

    }

}

const syncSocket = factory()

export default syncSocket
