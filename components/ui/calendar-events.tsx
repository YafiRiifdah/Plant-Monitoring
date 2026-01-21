'use client'

import * as React from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface CalendarEventsProps {
  selected?: Date
  onSelect?: (date: Date | undefined) => void
  eventDates?: Date[]
  className?: string
}

export function CalendarEvents({ selected, onSelect, eventDates = [], className }: CalendarEventsProps) {
  const [currentMonth, setCurrentMonth] = React.useState(selected || new Date())

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]

  const dayNames = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    return new Date(year, month + 1, 0).getDate()
  }

  const getFirstDayOfMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    return new Date(year, month, 1).getDay()
  }

  const previousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))
  }

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))
  }

  const handleDateClick = (day: number) => {
    const newDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day)
    onSelect?.(newDate)
  }

  const isSameDay = (date1: Date, date2: Date) => {
    return (
      date1.getDate() === date2.getDate() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getFullYear() === date2.getFullYear()
    )
  }

  const isToday = (day: number) => {
    const today = new Date()
    const checkDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day)
    return isSameDay(today, checkDate)
  }

  const isSelected = (day: number) => {
    if (!selected) return false
    const checkDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day)
    return isSameDay(selected, checkDate)
  }

  const hasEvent = (day: number) => {
    const checkDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day)
    return eventDates.some(eventDate => isSameDay(eventDate, checkDate))
  }

  const renderCalendarDays = () => {
    const daysInMonth = getDaysInMonth(currentMonth)
    const firstDay = getFirstDayOfMonth(currentMonth)
    const days = []

    // Previous month days
    const prevMonthDays = getDaysInMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1)
    )
    for (let i = firstDay - 1; i >= 0; i--) {
      days.push(
        <div
          key={`prev-${i}`}
          className="h-10 w-10 sm:h-11 sm:w-11 p-0 text-center text-sm sm:text-base flex items-center justify-center text-muted-foreground opacity-50"
        >
          {prevMonthDays - i}
        </div>
      )
    }

    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
      const todayClass = isToday(day) ? 'bg-accent text-accent-foreground' : ''
      const selectedClass = isSelected(day)
        ? 'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground'
        : 'hover:bg-accent hover:text-accent-foreground'
      const hasEventForDay = hasEvent(day)

      days.push(
        <div key={day} className="relative">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleDateClick(day)}
            className={cn(
              'h-10 w-10 sm:h-11 sm:w-11 p-0 font-normal text-sm sm:text-base relative',
              todayClass,
              selectedClass
            )}
          >
            {day}
          </Button>
          {hasEventForDay && (
            <div className="absolute top-0 right-0 h-1.5 w-1.5 rounded-full bg-primary" />
          )}
        </div>
      )
    }

    // Next month days
    const remainingDays = 42 - days.length // 6 rows × 7 days
    for (let day = 1; day <= remainingDays; day++) {
      days.push(
        <div
          key={`next-${day}`}
          className="h-10 w-10 sm:h-11 sm:w-11 p-0 text-center text-sm sm:text-base flex items-center justify-center text-muted-foreground opacity-50"
        >
          {day}
        </div>
      )
    }

    return days
  }

  return (
    <div className={cn('p-4', className)}>
      {/* Header with navigation */}
      <div className="flex items-center justify-between mb-4">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 sm:h-9 sm:w-9"
          onClick={previousMonth}
        >
          <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
        </Button>
        
        <div className="text-sm sm:text-base font-medium">
          {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
        </div>
        
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 sm:h-9 sm:w-9"
          onClick={nextMonth}
        >
          <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
        </Button>
      </div>

      {/* Day names */}
      <div className="grid grid-cols-7 mb-2">
        {dayNames.map((day) => (
          <div
            key={day}
            className="h-10 w-10 sm:h-11 sm:w-11 text-center text-xs sm:text-sm font-medium text-muted-foreground flex items-center justify-center"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {renderCalendarDays()}
      </div>
    </div>
  )
}