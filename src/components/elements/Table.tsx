import React from 'react'
import Text from './Text'

export interface TableColumn<T = any> {

    key: string
    label: string
    className?: string
    render?: (row: T, index: number) => React.ReactNode

}

export interface TableProps<T = any> extends React.TableHTMLAttributes<HTMLTableElement> {

    columns?: TableColumn<T>[]
    data?: T[]
    emptyText?: string
    onRowClick?: (row: T, index: number) => void
    wrapperClassName?: string
    className?: string
    children?: React.ReactNode

}

export function Thead({ className = '', children, ...rest }: React.HTMLAttributes<HTMLTableSectionElement>) {

    return (

        <thead {...rest} className={`${THEAD_CLASS} ${className}`}>

            {children}

        </thead>

    )

}

export function Tbody({ className = '', children, ...rest }: React.HTMLAttributes<HTMLTableSectionElement>) {

    return (

        <tbody {...rest} className={`${TBODY_CLASS} ${className}`}>

            {children}

        </tbody>

    )

}

export function Tr({ className = '', children, ...rest }: React.HTMLAttributes<HTMLTableRowElement>) {

    return (

        <tr {...rest} className={`${TR_CLASS} ${className}`}>

            {children}

        </tr>

    )

}

export function Th({ className = '', children, ...rest }: React.ThHTMLAttributes<HTMLTableCellElement>) {

    return (

        <th {...rest} className={`${TH_CLASS} ${className}`}>

            {children}

        </th>

    )

}

export function Td({ className = '', children, ...rest }: React.TdHTMLAttributes<HTMLTableCellElement>) {

    return (

        <td {...rest} className={`${TD_CLASS} ${className}`}>

            {children}

        </td>

    )

}

function Table<T = any>({ columns, data, emptyText = 'Nenhum registro encontrado.', onRowClick, wrapperClassName = '', className = '', children, ...rest }: TableProps<T>) {

    const isDeclarative = Array.isArray(columns)

    return (

        <div className={`${WRAPPER_CLASS} ${wrapperClassName}`}>

            <table {...rest} className={`${TABLE_CLASS} ${className}`}>

                {isDeclarative ? (

                    <>

                        <Thead>

                            <Tr className="hover:bg-transparent!">

                                {columns.map(column => (

                                    <Th key={column.key} className={column.className}>{column.label}</Th>

                                ))}

                            </Tr>

                        </Thead>

                        <Tbody>

                            {(!data || data.length === 0) && (

                                <Tr className="hover:bg-transparent!">

                                    <Td colSpan={columns.length} className="text-center py-6">

                                        <Text className="text-2">{emptyText}</Text>

                                    </Td>

                                </Tr>

                            )}

                            {data?.map((row: any, rowIndex: number) => (

                                <Tr key={row?.id ?? rowIndex} onClick={() => onRowClick && onRowClick(row, rowIndex)} className={onRowClick ? 'cursor-pointer' : ''}>

                                    {columns.map(column => (

                                        <Td key={column.key} className={column.className}>

                                            {column.render ? column.render(row, rowIndex) : row?.[column.key]}

                                        </Td>

                                    ))}

                                </Tr>

                            ))}

                        </Tbody>

                    </>

                ) : children}

            </table>

        </div>

    )

}

const TableCompound = Object.assign(Table, {

    Head: Thead,
    Body: Tbody,
    Row: Tr,
    Th,
    Td

})

export default TableCompound

const WRAPPER_CLASS = 'w-full overflow-x-auto rounded-2xl border-1 background-2'
const TABLE_CLASS = 'w-full border-collapse text-left'
const THEAD_CLASS = 'border-b border-[var(--border-1)] background-1'
const TBODY_CLASS = 'divide-y divide-[var(--border-1)]'
const TR_CLASS = 'transition-colors hover:bg-[var(--background-1)]'
const TH_CLASS = 'px-3 py-3 text font-bold text-2 whitespace-nowrap'
const TD_CLASS = 'px-3 py-3 text text-1'
