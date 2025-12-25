
import React, { useEffect } from 'react'
import { useApp } from '../context/AppContext.jsx'
import CalendarView from '../components/Calendar/CalendarView.jsx'

export default function Calendar(){
  const { calendarEvents, loadCalendar } = useApp()
  useEffect(()=>{ loadCalendar() },[])
  return (
    <div className="card pad">
      <h2>Calendar</h2>
      <CalendarView events={calendarEvents.map(e=>({ title:e.title, date:e.datetime }))} />
    </div>
  )
}
