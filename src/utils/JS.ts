function factory() {

    return {

        sleep: (ms: number) => new Promise(resolve => setTimeout(resolve, ms)),

        random: (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min,

        compare: (a: any, b: any) => JSON.stringify(a, Object.keys(a).sort()) === JSON.stringify(b, Object.keys(b).sort()),

        isEmpty: (obj: any) => Object.keys(obj).length === 0 && obj.constructor === Object,

        isObject: (obj: any) => obj !== null && typeof obj === 'object' && !Array.isArray(obj),

        isArray: (obj: any) => Array.isArray(obj),

        isEqual: (a: any, b: any) => JSON.stringify(a, Object.keys(a).sort()) === JSON.stringify(b, Object.keys(b).sort()),

        UUID: () => {

            try {

                return crypto.randomUUID()

            } catch (error) {

                console.warn(error)

                return `id-time-${new Date().getTime()}-${Math.floor(Math.random() * 1000000)}`

            }

        }

    }

}

const JS = factory()

export default JS