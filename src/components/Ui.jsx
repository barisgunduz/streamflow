import React from 'react'

export function Card({ title, children, right }) {
  return (
    <div className="card">
      {title ? (
        <div className="card-head">
          <div className="card-title">{title}</div>
          <div className="card-right">{right}</div>
        </div>
      ) : null}
      <div className="card-body">{children}</div>
    </div>
  )
}

export function Badge({ children, variant = 'default' }) {
  return <span className={`badge badge-${variant}`}>{children}</span>
}

export function Divider() {
  return <div className="divider" />
}

export function Empty({ title = 'Nothing here yet', hint }) {
  return (
    <div className="empty">
      <div className="empty-title">{title}</div>
      {hint ? <div className="empty-hint">{hint}</div> : null}
    </div>
  )
}

export function IconButton({ children, onClick, title, type = 'button' }) {
  return (
    <button type={type} className="iconbtn" onClick={onClick} title={title}>
      {children}
    </button>
  )
}

export function Modal({ title, children, footer, onClose }) {
  React.useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="modal-overlay" onMouseDown={onClose}>
      <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div className="modal-title">{title}</div>
          <button className="btn btn-ghost" onClick={onClose}>Close</button>
        </div>
        <div className="modal-body">{children}</div>
        {footer ? <div className="modal-footer">{footer}</div> : null}
      </div>
    </div>
  )
}
