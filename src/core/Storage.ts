const PREFIX = 'sync_'

function factory() {

    return {

        get: (key: string): any => {

            try {

                const raw = localStorage.getItem(`${PREFIX}${key}`)

                if (!raw) return null

                return JSON.parse(raw)

            } catch {

                return null

            }

        },

        set: (key: string, value: any): void => {

            try {

                localStorage.setItem(`${PREFIX}${key}`, JSON.stringify(value))

            } catch {

                // ignore storage quota errors

            }

        },

        remove: (key: string): void => {

            try {

                localStorage.removeItem(`${PREFIX}${key}`)

            } catch {

                // ignore storage errors

            }

        },

        _clear: (): void => {

            try {

                Object.keys(localStorage)
                    .filter(k => k.startsWith(PREFIX))
                    .forEach(k => localStorage.removeItem(k))

            } catch {

                // ignore storage errors

            }

        },

    }

}

const Storage = factory()

export default Storage
