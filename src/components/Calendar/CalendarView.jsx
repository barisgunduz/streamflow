
import React from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import interactionPlugin from '@fullcalendar/interaction'

export default function CalendarView({ events=[] }){
  return (
    <div style={{maxWidth:'100%',overflow:'hidden'}}>
      <FullCalendar
        plugins={[dayGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        headerToolbar={{ left:'prev,next today', center:'title', right:'dayGridMonth' }}
        events={events}
        height="auto"
      />
    </div>
  )
}
