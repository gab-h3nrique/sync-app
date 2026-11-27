import React, { useEffect, useState } from 'react'
import Modal from '../elements/Modal'
import Button from '../elements/Button'
import Subtittle from '../elements/Subtittle'
import Text from '../elements/Text'
import Legend from '../elements/Legend'

export interface CalendarModalProps {

    isOpen: boolean
    value?: string
    onClose: () => void
    onSelect: (date: string) => void

}

type ViewMode = 'days' | 'months' | 'years'

const WEEK_DAYS = [ 'Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb' ]

const MONTHS = [
    'Janeiro',
    'Fevereiro',
    'Março',
    'Abril',
    'Maio',
    'Junho',
    'Julho',
    'Agosto',
    'Setembro',
    'Outubro',
    'Novembro',
    'Dezembro'
]

const SHORT_MONTHS = [
    'Jan',
    'Fev',
    'Mar',
    'Abr',
    'Mai',
    'Jun',
    'Jul',
    'Ago',
    'Set',
    'Out',
    'Nov',
    'Dez'
]

function parseDateValue(value?: string): Date | null {

    if (!value) return null

    const brMatch = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value.trim())

    if (brMatch) {

        const day = Number(brMatch[1])

        const month = Number(brMatch[2]) - 1

        const year = Number(brMatch[3])

        const parsed = new Date(year, month, day)

        if (parsed.getFullYear() === year && parsed.getMonth() === month && parsed.getDate() === day) return parsed

        return null

    }

    const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim())

    if (isoMatch) {

        const year = Number(isoMatch[1])

        const month = Number(isoMatch[2]) - 1

        const day = Number(isoMatch[3])

        const parsed = new Date(year, month, day)

        if (parsed.getFullYear() === year && parsed.getMonth() === month && parsed.getDate() === day) return parsed

        return null

    }

    return null

}

function formatDateBR(date: Date): string {

    const day = String(date.getDate()).padStart(2, '0')

    const month = String(date.getMonth() + 1).padStart(2, '0')

    const year = date.getFullYear()

    return `${day}/${month}/${year}`

}

function isSameDay(a: Date | null, b: Date | null): boolean {

    if (!a || !b) return false

    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()

}

function buildCalendarDays(year: number, month: number): (Date | null)[] {

    const firstDayOfWeek = new Date(year, month, 1).getDay()

    const totalDays = new Date(year, month + 1, 0).getDate()

    const cells: (Date | null)[] = []

    for (let i = 0; i < firstDayOfWeek; i++) cells.push(null)

    for (let day = 1; day <= totalDays; day++) cells.push(new Date(year, month, day))

    return cells

}

function buildYearRange(year: number): number[] {

    const startYear = Math.floor(year / 12) * 12

    const years: number[] = []

    for (let i = 0; i < 12; i++) years.push(startYear + i)

    return years

}

export default function CalendarModal({ isOpen, value, onClose, onSelect }: CalendarModalProps) {

    const today = new Date()

    const [ viewDate, setViewDate ] = useState<Date>(() => parseDateValue(value) || new Date())

    const [ selectedDate, setSelectedDate ] = useState<Date | null>(() => parseDateValue(value))

    const [ viewMode, setViewMode ] = useState<ViewMode>('days')

    useEffect(() => {

        if (!isOpen) return

        const parsed = parseDateValue(value)

        setSelectedDate(parsed)

        setViewDate(parsed || new Date())

        setViewMode('days')

    }, [ isOpen, value ])

    const year = viewDate.getFullYear()

    const month = viewDate.getMonth()

    const days = buildCalendarDays(year, month)

    const years = buildYearRange(year)

    function handlePrev() {

        if (viewMode === 'years') return setViewDate(new Date(year - 12, month, 1))

        if (viewMode === 'months') return setViewDate(new Date(year - 1, month, 1))

        setViewDate(new Date(year, month - 1, 1))

    }

    function handleNext() {

        if (viewMode === 'years') return setViewDate(new Date(year + 12, month, 1))

        if (viewMode === 'months') return setViewDate(new Date(year + 1, month, 1))

        setViewDate(new Date(year, month + 1, 1))

    }

    function handleToggleMonths() {

        setViewMode(prev => prev === 'months' ? 'days' : 'months')

    }

    function handleToggleYears() {

        setViewMode(prev => prev === 'years' ? 'days' : 'years')

    }

    function handlePickMonth(targetMonth: number) {

        setViewDate(new Date(year, targetMonth, 1))

        setViewMode('days')

    }

    function handlePickYear(targetYear: number) {

        setViewDate(new Date(targetYear, month, 1))

        setViewMode('days')

    }

    function handleSelectToday() {

        const now = new Date()

        setViewDate(now)

        setSelectedDate(now)

        setViewMode('days')

    }

    function handleConfirm() {

        if (!selectedDate) return

        onSelect(formatDateBR(selectedDate))

        onClose()

    }

    function handlePickDay(day: Date) {

        setSelectedDate(day)

    }

    return (

        <Modal className="flex-col! w-full max-w-sm" isOpen={isOpen} onClose={onClose}>

            <Modal.Header>

                <div className="flex items-center gap-1">

                    <Button type="1" className={`border-none! px-2 py-1 items-center ${viewMode === 'months' ? 'text-color-1!' : ''}`} onClick={handleToggleMonths}>

                        <Subtittle className={viewMode === 'months' ? 'text-color-1!' : ''}>{MONTHS[month]}</Subtittle>

                    </Button>

                    <Button type="1" className={`border-none! px-2 py-1 items-center ${viewMode === 'years' ? 'text-color-1!' : ''}`} onClick={handleToggleYears}>

                        <Subtittle className={viewMode === 'years' ? 'text-color-1!' : ''}>{year}</Subtittle>

                    </Button>

                </div>

                <div className="ml-auto flex items-center gap-1">

                    <Button type="1" icon="chevron-left" className="items-center justify-center" onClick={handlePrev} aria-label="Anterior"/>

                    <Button type="1" icon="chevron-right" className="items-center justify-center" onClick={handleNext} aria-label="Próximo"/>

                    <Button type="1" icon="xmark" className="border-none! items-center justify-center" onClick={onClose} aria-label="Fechar calendário"/>

                </div>

            </Modal.Header>

            <Modal.Content>

                {viewMode === 'days' && (

                    <>

                        <div className="grid grid-cols-7 gap-1 mb-2 text-center">

                            {WEEK_DAYS.map(day => (

                                <Legend key={day} className="text-2 uppercase py-1">{day}</Legend>

                            ))}

                        </div>

                        <div className="grid grid-cols-7 gap-1">

                            {days.map((day, index) => {

                                if (!day) return <span key={`empty-${index}`} className="h-9 w-full"/>

                                const selected = isSameDay(day, selectedDate)

                                const isToday = isSameDay(day, today)

                                return (

                                    <button
                                        key={day.toISOString()}
                                        type="button"
                                        onClick={() => handlePickDay(day)}
                                        onDoubleClick={() => {

                                            onSelect(formatDateBR(day))

                                            onClose()

                                        }}
                                        className={`h-9 w-full flex items-center justify-center rounded-[.6rem] text cursor-pointer transition-colors border-1 ${
                                            selected
                                                ? 'background-color-1 text-3 border-color-1 font-bold'
                                                : isToday
                                                    ? 'background-1 text-color-1 border-color-1'
                                                    : 'background-1 text-1 border-transparent hover:border-[var(--border-2)]'
                                        }`}
                                    >

                                        <Text className={selected ? 'text-3! font-bold' : isToday ? 'text-color-1!' : ''}>{day.getDate()}</Text>

                                    </button>

                                )

                            })}

                        </div>

                    </>

                )}

                {viewMode === 'months' && (

                    <div className="grid grid-cols-3 gap-2">

                        {SHORT_MONTHS.map((label, index) => {

                            const isSelectedMonth = index === month

                            const isCurrentMonth = index === today.getMonth() && year === today.getFullYear()

                            return (

                                <button
                                    key={label}
                                    type="button"
                                    onClick={() => handlePickMonth(index)}
                                    className={`h-10 w-full flex items-center justify-center rounded-[.6rem] text cursor-pointer transition-colors border-1 ${
                                        isSelectedMonth
                                            ? 'background-color-1 text-3 border-color-1 font-bold'
                                            : isCurrentMonth
                                                ? 'background-1 text-color-1 border-color-1'
                                                : 'background-1 text-1 border-transparent hover:border-[var(--border-2)]'
                                    }`}
                                >

                                    <Text className={isSelectedMonth ? 'text-3! font-bold' : isCurrentMonth ? 'text-color-1!' : ''}>{label}</Text>

                                </button>

                            )

                        })}

                    </div>

                )}

                {viewMode === 'years' && (

                    <div className="grid grid-cols-3 gap-2">

                        {years.map(targetYear => {

                            const isSelectedYear = targetYear === year

                            const isCurrentYear = targetYear === today.getFullYear()

                            return (

                                <button
                                    key={targetYear}
                                    type="button"
                                    onClick={() => handlePickYear(targetYear)}
                                    className={`h-10 w-full flex items-center justify-center rounded-[.6rem] text cursor-pointer transition-colors border-1 ${
                                        isSelectedYear
                                            ? 'background-color-1 text-3 border-color-1 font-bold'
                                            : isCurrentYear
                                                ? 'background-1 text-color-1 border-color-1'
                                                : 'background-1 text-1 border-transparent hover:border-[var(--border-2)]'
                                    }`}
                                >

                                    <Text className={isSelectedYear ? 'text-3! font-bold' : isCurrentYear ? 'text-color-1!' : ''}>{targetYear}</Text>

                                </button>

                            )

                        })}

                    </div>

                )}

            </Modal.Content>

            <Modal.Footer>

                <Button type="1" className="mr-auto items-center" onClick={handleSelectToday}>Hoje</Button>

                <Button type="2" className="items-center" onClick={onClose}>Cancelar</Button>

                <Button type="3" icon="check" className="items-center disabled:opacity-50 disabled:cursor-not-allowed" onClick={handleConfirm} disabled={!selectedDate}>Confirmar</Button>

            </Modal.Footer>

        </Modal>

    )

}
