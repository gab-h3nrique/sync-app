import React, { useMemo } from 'react'
import Button from './Button'
import Legend from './Legend'
import toast from '../../utils/toast'
import Text from './Text'

export interface JsonProps {

    value: unknown
    title?: string
    className?: string
    maxHeight?: string

}

const TOKEN_REGEX = /("(?:\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(?:\s*:)?|\b(?:true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g

function parseJsonValue(value: unknown): unknown {

    if (typeof value !== 'string') return value

    const trimmed = value.trim()

    if (!trimmed) return value

    try {

        return JSON.parse(trimmed)

    } catch {

        return value

    }

}

function formatJson(value: unknown): string {

    const parsed = parseJsonValue(value)

    if (parsed === undefined) return 'undefined'

    try {

        return JSON.stringify(parsed, null, 2) ?? String(parsed)

    } catch {

        return String(parsed)

    }

}

function highlightJson(text: string): React.ReactNode[] {

    const nodes: React.ReactNode[] = []

    let lastIndex = 0

    let keyIndex = 0

    TOKEN_REGEX.lastIndex = 0

    let match = TOKEN_REGEX.exec(text)

    while (match !== null) {

        const token = match[0]

        const start = match.index

        if (start > lastIndex) {

            nodes.push(<span key={`p-${keyIndex++}`} className="text-1">{text.slice(lastIndex, start)}</span>)

        }

        if (token.startsWith('"') && token.endsWith(':')) {

            const colonIndex = token.lastIndexOf(':')

            const keyPart = token.slice(0, colonIndex)

            const colonPart = token.slice(colonIndex)

            nodes.push(<span key={`k-${keyIndex++}`} className="text-color-1">{keyPart}</span>)

            nodes.push(<span key={`c-${keyIndex++}`} className="text-2">{colonPart}</span>)

        } else if (token.startsWith('"')) {

            nodes.push(<span key={`s-${keyIndex++}`} className="text-indicator-1">{token}</span>)

        } else if (token === 'true' || token === 'false') {

            nodes.push(<span key={`b-${keyIndex++}`} className="text-indicator-2">{token}</span>)

        } else if (token === 'null') {

            nodes.push(<span key={`n-${keyIndex++}`} className="text-2 italic">{token}</span>)

        } else {

            nodes.push(<span key={`d-${keyIndex++}`} className="text-indicator-4">{token}</span>)

        }

        lastIndex = start + token.length

        match = TOKEN_REGEX.exec(text)

    }

    if (lastIndex < text.length) {

        nodes.push(<span key={`e-${keyIndex++}`} className="text-1">{text.slice(lastIndex)}</span>)

    }

    return nodes

}

export default function Json({ value, title, className = '', maxHeight = 'max-h-72' }: JsonProps) {

    const formatted = useMemo(() => formatJson(value), [ value ])

    const highlighted = useMemo(() => highlightJson(formatted), [ formatted ])

    async function handleCopy() {

        try {

            await navigator.clipboard.writeText(formatted)

            toast('success', 'JSON copiado!', 2)

        } catch {

            toast('error', 'Não foi possível copiar o JSON.', 3)

        }

    }

    return (

        <div className={`w-full min-w-0 flex flex-col rounded-xl border-1 background-1 overflow-hidden ${className}`}>

            <div className="flex items-center justify-between gap-2 px-3 py-1.5 border-b border-[var(--border-1)] background-2 shrink-0">

                <Text className="text-2 font-bold truncate">{title || 'JSON'}</Text>

                <Button type={1} icon="copy" className="border-none! p-1! shrink-0" onClick={handleCopy} aria-label="Copiar JSON"/>

            </div>

            <div className={`w-full min-w-0 overflow-auto ${maxHeight}`}>

                <pre className="font-mono text-xs leading-relaxed p-3 whitespace-pre-wrap break-words">{highlighted}</pre>

            </div>

        </div>

    )

}
