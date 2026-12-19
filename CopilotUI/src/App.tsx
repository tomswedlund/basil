import { useState, useEffect, useRef } from 'react'
import ReactMarkdown from 'react-markdown'
import './App.css'
import sidebarIcon from './sidebar-toggle.svg'
import gearIcon from './gear-icon.svg'
import basilIcon from './basil-icon-med.png'

const UserMessage = ({ content, idx, turnId, lastInTurn }) => (
  <div className={`message user${lastInTurn ? ' turn-end' : ''}`} data-turn={turnId || ''}>
    <div className="user-bubble">{content}</div>
  </div>
)

const AssistantMessage = ({ content, idx, turnId, lastInTurn }) => (
  <div className={`message assistant${lastInTurn ? ' turn-end' : ''}`} data-turn={turnId || ''}>
    <div className="assistant-bubble"><ReactMarkdown>{content}</ReactMarkdown></div>
  </div>
)

const ToolCallMessage = ({ toolName, description, arguments: args, status, result, idx, turnId, lastInTurn }) => {
  const [expanded, setExpanded] = useState(false)
  const isRunning = status === 'running'
  const headerLabel = description || 'Tool call'
  let prettyArgs = ''
  try { prettyArgs = JSON.stringify(JSON.parse(args || '{}'), null, 2) } catch { prettyArgs = args || '{}' }

  return (
    <div className={`message tool-call${lastInTurn ? ' turn-end' : ''}`} data-turn={turnId || ''}>
      <div className="tool-call-card">
        <div className="tool-call-header" onClick={() => setExpanded(!expanded)}>
          <span className="tool-call-toggle">{expanded ? '▼' : '▶'}</span>
          <span className="tool-call-name">{headerLabel}</span>
          {!expanded && isRunning && <span className="tool-call-spinner"></span>}
        </div>
        {expanded && (
          <div className="tool-call-body">
            <pre className="tool-call-args">{prettyArgs}</pre>
            {isRunning && <div className="tool-call-running">Running ...</div>}
            {status === 'complete' && result && <pre className="tool-result-output">{result}</pre>}
          </div>
        )}
      </div>
    </div>
  )
}

// ---- Settings components ----

const GithubIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z"/>
  </svg>
)

const DiskStackIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="8" cy="3" rx="5.5" ry="2" />
    <ellipse cx="8" cy="3" rx="5.5" ry="2" transform="translate(0 3)" />
    <ellipse cx="8" cy="3" rx="5.5" ry="2" transform="translate(0 6)" />
    <path d="M2.5 3 L2.5 12 C2.5 13.1 4.9 14 8 14 C11.1 14 13.5 13.1 13.5 12 L13.5 3" />
  </svg>
)

const PlugIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg">
    <path d="M5 2 L5 5 M11 2 L11 5 M4 5 L12 5 L12 8 C12 10 10.5 11.5 8 11.5 C5.5 11.5 4 10 4 8 L4 5" />
    <path d="M8 11.5 L8 14" />
  </svg>
)

const settingsMenuItems = [
  { id: 'github', label: 'GitHub', icon: <GithubIcon /> },
  { id: 'providers', label: 'Model providers', icon: <DiskStackIcon /> },
  { id: 'mcp', label: 'MCP', icon: <PlugIcon /> },
]

const settingsTabTitles = {
  github: 'GitHub',
  providers: 'Model providers',
  mcp: 'MCP',
}

const SettingsSidebar = ({ items, activeTab, onTabChange, isMobile, visible, onBack }) => (
  <aside className={`settings-sidebar ${isMobile ? 'mobile' : ''} ${isMobile && visible ? 'visible' : ''}`}>
    <div className="settings-sidebar-header">
      {isMobile && <button className="settings-back-btn" onClick={onBack}>◀</button>}
      <h2>Settings</h2>
    </div>
    <div className="settings-nav">
      {items.map(item => (
        <div
          key={item.id}
          className={`settings-nav-item ${activeTab === item.id ? 'active' : ''}`}
          onClick={() => { onTabChange(item.id); if (isMobile) onBack(); }}
        >
          <span className="settings-nav-icon">{item.icon}</span>
          <span className="settings-nav-label">{item.label}</span>
        </div>
      ))}
    </div>
  </aside>
)

const SettingsItem = ({ header, description, children, onChange }) => (
  <div className="settings-item">
    <div className="settings-item-header">
      <span className="settings-item-title">{header}</span>
    </div>
    {description && <p className="settings-item-desc">{description}</p>}
    <div className="settings-item-control" onChange={onChange}>
      {children}
    </div>
  </div>
)

const SettingsPanel = ({ title, children, isMobile, onOpenSidebar }) => (
  <div className="settings-panel">
    <div className="settings-panel-header">
      {isMobile && <button className="settings-menu-btn" onClick={onOpenSidebar}>☰</button>}
      <h1>{title}</h1>
    </div>
    <div className="settings-panel-content">
      {children}
    </div>
  </div>
)

const ProviderModel = ({ model, isDefault, onDelete }) => (
  <div className="provider-model-row">
    <span className="provider-model-radio">{isDefault ? '◉' : '○'}</span>
    <div className="provider-model-info">
      <span className="provider-model-id">{model.id}</span>
      <span className="provider-model-wire">wire: {model.wire}</span>
    </div>
    {isDefault && <span className="provider-model-default-badge">DEFAULT</span>}
    <button className="provider-model-delete" onClick={onDelete}>✕</button>
  </div>
)

const ProviderConfig = ({ provider, isDefault, onSetDefault, onRemove, onBlur, onNameChange }) => (
  <div className="provider-card-body" onBlur={onBlur}>
    <div className="provider-field">
      <label className="provider-field-label">Provider name</label>
      <input className="settings-input" type="text" defaultValue={provider.name} onChange={onNameChange} placeholder="Provider name" />
    </div>
    <div className="provider-field">
      <label className="provider-field-label">Base URL</label>
      <input className="settings-input" type="text" defaultValue={provider.baseUrl} />
    </div>
    <div className="provider-field">
      <label className="provider-field-label">API Key</label>
      <input className="settings-input" type="password" defaultValue={provider.apiKey} />
    </div>
    <div className="provider-field">
      <label className="provider-field-label">Wire API</label>
      <select className="settings-select" defaultValue={provider.wireApi}>
        <option value="chat">chat/completions</option>
        <option value="responses">responses</option>
      </select>
    </div>

    <div className="provider-models-section">
      <div className="provider-models-header">
        <span className="provider-models-label">Models</span>
        <button className="provider-add-model-btn">+ Add model</button>
      </div>
      <div className="provider-model-list">
        {provider.models.map((m, i) => (
          <ProviderModel key={i} model={m} isDefault={m.id === provider.defaultModel} />
        ))}
      </div>
    </div>

    <div className="provider-card-actions">
      <button className="settings-btn" onClick={onSetDefault} disabled={isDefault}>Set as default</button>
      <button className="settings-btn danger" onClick={onRemove}>Remove provider</button>
    </div>
  </div>
)

const ProviderCard = ({ provider, isDefault, onSetDefault, onRemove, onBlur, onNameChange }) => {
  const [expanded, setExpanded] = useState(false)
  return (
    <div className={`provider-card ${expanded ? 'expanded' : 'collapsed'}`}>
      <div className="provider-card-header" onClick={() => setExpanded(!expanded)}>
        <span className="provider-card-toggle">{expanded ? '▼' : '▶'}</span>
        <span className="provider-card-name">{provider.name || 'Unnamed'}</span>
        <span className="provider-card-type">{provider.type}</span>
        {isDefault && <span className="provider-card-default-badge">DEFAULT</span>}
      </div>
      {expanded && (
        <ProviderConfig
          provider={provider}
          isDefault={isDefault}
          onSetDefault={onSetDefault}
          onRemove={onRemove}
          onBlur={onBlur}
          onNameChange={onNameChange}
        />
      )}
    </div>
  )
}

const ThinkingIndicator = () => (
  <div className="thinking-indicator">
    <span className="thinking-dot"></span>
    <span className="thinking-dot"></span>
    <span className="thinking-dot"></span>
  </div>
)

const ChatInput = ({ inputProps, onSend, thinking, sticky }) => (
  <div className={sticky ? 'input-area' : 'input-area-inline'}>
    {thinking && <ThinkingIndicator />}
    <div className="input-wrapper">
      <input 
        value={inputProps.value}
        onChange={inputProps.onChange}
        placeholder={inputProps.placeholder}
        onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); onSend?.(); } }}
      />
      <button onClick={onSend}>➤</button>
    </div>
  </div>
)

const Messages = ({ messages, inputProps, onSend, thinking }) => {
  // Determine if each message is the last in its turn (next message has a different turn or is a user message)
  const isLastInTurn = (i) => {
    if (i >= messages.length - 1) return true
    const cur = messages[i]
    const next = messages[i + 1]
    if (next.role === 'user') return true
    if (cur.turnId && next.turnId && cur.turnId !== next.turnId) return true
    return false
  }
  return (
  <>
    <div className="messages">
      {messages.map((m, i) => {
        const lastInTurn = isLastInTurn(i)
        if (m.role === 'user') return <UserMessage key={i} content={m.content} idx={i} turnId={m.turnId} lastInTurn={lastInTurn} />
        if (m.role === 'tool_call') return <ToolCallMessage key={i} toolName={m.toolName} description={m.description} arguments={m.arguments} status={m.status} result={m.result} idx={i} turnId={m.turnId} lastInTurn={lastInTurn} />
        return <AssistantMessage key={i} content={m.content} idx={i} turnId={m.turnId} lastInTurn={lastInTurn} />
      })}
    </div>
    <ChatInput inputProps={inputProps} onSend={onSend} thinking={thinking} sticky />
  </>
  )
}

const EmptyState = ({ inputProps, onSend, thinking }) => (
  <div className="empty-state">
    <div className="empty-state-content">
      <h1 className="empty-state-title">Start, you vicious bastard!</h1>
      <ChatInput inputProps={inputProps} onSend={onSend} thinking={thinking} sticky={false} />
    </div>
  </div>
)

const SidebarHeader = ({ sidebarCollapsed, onToggleSidebar, isMobile, onCloseMobile, onOpenMobile, onOpenSettings }) => (
  <div className="sidebar-header">
    {!sidebarCollapsed && (
      <div className="sidebar-header-content">
        <img src={basilIcon} alt="Basil" className="basil-icon" />
        <span className="basil-text">Basil</span>
      </div>
    )}
    <div className="sidebar-icons">
      {sidebarCollapsed && (
        <button className="sidebar-icon expand-icon" onClick={() => {
          if (isMobile && onOpenMobile) onOpenMobile();
          else onToggleSidebar();
        }}>
          <img src={sidebarIcon} alt="Expand" className="sidebar-svg" />
        </button>
      )}
      {!sidebarCollapsed && (
        <>
          <button className="sidebar-icon gear-icon" onClick={onOpenSettings}>
            <img src={gearIcon} alt="Settings" className="sidebar-svg" />
          </button>
          <button className="sidebar-icon collapse-icon" onClick={() => {
            if (isMobile && onCloseMobile) onCloseMobile();
            else onToggleSidebar();
          }}>
            <img src={sidebarIcon} alt="Collapse" className="sidebar-svg" />
          </button>
        </>
      )}
    </div>
  </div>
)

const CollapsibleSection = ({ title, children, isCollapsed, onToggle, showNewButton, onNew }) => (
  <div className="collapsible-section">
    <div className="section-header">
      <button className="collapse-btn" onClick={onToggle}>
        {isCollapsed ? '▶' : '▼'}
      </button>
      <h3>{title}</h3>
      {showNewButton && (
        <button className="new-chat-btn" onClick={onNew}>
          +
        </button>
      )}
    </div>
    {!isCollapsed && <div className="section-content">{children}</div>}
  </div>
)

const ChatHeader = ({ title, onToggleSidebar, isMobile }) => (
  <header className="chat-header">
    {isMobile && (
      <button className="mobile-menu-btn" onClick={onToggleSidebar}>
        <img src={sidebarIcon} alt="Menu" className="sidebar-svg" />
      </button>
    )}
    <div className="chat-header-title">{title}</div>
  </header>
)

const SessionItem = ({ name, isActive, status = 'idle', onClick, onContextMenu, renaming, renameValue, onRenameChange, onRenameCommit, onRenameCancel }) => {
  const statusColor = {
    idle: '#21262d',
    working: '#f1c40f',
    error: '#e74c3c',
    completed: '#2ecc71'
  }[status]

  return (
    <div
      className={`session-item ${isActive ? 'active' : ''}`}
      onClick={onClick}
      onContextMenu={onContextMenu}
    >
      <span className="status-indicator" style={{ backgroundColor: statusColor }}></span>
      {renaming ? (
        <input
          className="rename-input"
          autoFocus
          value={renameValue}
          onChange={e => onRenameChange(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter') { e.preventDefault(); onRenameCommit() }
            if (e.key === 'Escape') { e.preventDefault(); onRenameCancel() }
          }}
          onBlur={onRenameCommit}
          onClick={e => e.stopPropagation()}
        />
      ) : name}
    </div>
  )
}

function App() {
  // force reload
  const [input, setInput] = useState('')
  const [sessions, setSessions] = useState<{id:string, title:string, status:string}[]>([])
  const [selectedSessionId, setSelectedSessionId] = useState<string>('')
  const [messagesMap, setMessagesMap] = useState<Record<string, {role:string, content:string, turnId?:string, toolCallId?:string, toolName?:string, description?:string, arguments?:string, status?:string, result?:string}[]>>({})
  // Temp session ids that exist only locally until the first prompt creates them on the backend.
  const tempIdsRef = useRef<Set<string>>(new Set())
  const [contextMenu, setContextMenu] = useState<{x:number, y:number, sessionId:string} | null>(null)
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const [isThinking, setIsThinking] = useState(false)
  const [chatCollapsed, setChatCollapsed] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [sidebarVisible, setSidebarVisible] = useState(true)
  const [debugMode, setDebugMode] = useState(false)
  const [debugComponent, setDebugComponent] = useState('')
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768)
  const [showSettings, setShowSettings] = useState(false)
  const [settingsTab, setSettingsTab] = useState('github')
  const [settingsSidebarVisible, setSettingsSidebarVisible] = useState(false)
  const [githubAuth, setGithubAuth] = useState({ status: 'idle', userCode: '', verificationUri: '', deviceCode: '', interval: 5, error: '', username: '' })
  const [providers, setProviders] = useState(() => {
    try { const saved = localStorage.getItem('providers'); if (saved) return JSON.parse(saved) } catch {}
    return [
      { name: 'DeepInfra', type: 'openai-compatible', baseUrl: 'https://api.deepinfra.com/v1/openai', apiKey: 'sk-di-sMmEbw9M1LfAAPGqEcIzo7xnXoscOhwO', wireApi: 'chat', defaultModel: 'glm-5.3', models: [{ id: 'glm-5.3', wire: 'zai-org/GLM-5.3' }] },
    ]
  })
  const [defaultProviderName, setDefaultProviderName] = useState(() => {
    try { return localStorage.getItem('defaultProviderName') || 'DeepInfra' } catch { return 'DeepInfra' }
  })
  
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setDebugMode(params.get('debug') === '1')
  }, [])

  useEffect(() => {
    // Apply red border to all instances of the selected component class
    const styleId = 'debug-highlight-style'
    let el = document.getElementById(styleId)
    if (el) el.remove()
    if (debugComponent) {
      el = document.createElement('style')
      el.id = styleId
      // debugComponent may be pipe-separated CSS classes (e.g. "input-area|input-wrapper")
      const selectors = debugComponent.split('|').map(c => `.${c.trim()}`).join(', ')
      el.textContent = `${selectors} { outline: 2px solid red !important; outline-offset: -1px; }`
      document.head.appendChild(el)
    }
  }, [debugComponent])

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const res = await fetch('/api/v1/sessions')
        if (res.ok) {
          const list: {id:string, title:string}[] = await res.json()
          const sess = list.map(s => ({ id: s.id, title: s.title || s.id, status: 'idle' as const }))
          setSessions(sess)
          if (sess.length > 0 && !selectedSessionId) {
            const first = sess[0].id
            setSelectedSessionId(first)
            loadSessionMessages(first)
          }
        }
      } catch (e) {
        console.error('Failed to fetch sessions', e)
      }
    }
    fetchSessions()
  }, [])
  
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 768
      setIsMobile(mobile)
      if (mobile) {
        setSidebarVisible(false)
        setSidebarCollapsed(false)
      } else {
        setSidebarVisible(true)
      }
    }
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])
  
  const loadSessionMessages = async (sessionId) => {
    if (tempIdsRef.current.has(sessionId)) return
    try {
      const res = await fetch(`/api/v1/sessions/${sessionId}/messages`)
      if (res.ok) {
        const msgs: {role:string, content:string, toolCallId?:string, toolName?:string, description?:string, arguments?:string, status?:string, result?:string}[] = await res.json()
        setMessagesMap(m => ({ ...m, [sessionId]: msgs }))
      }
    } catch (e) {
      console.error('Failed to load session messages', e)
    }
  }

  const handleSessionClick = (sessionId) => {
    setSelectedSessionId(sessionId)
    setSessions(prev => prev.map(s => 
      s.id === sessionId ? { ...s, status: 'idle' } : s
    ))
    if (!messagesMap[sessionId]) {
      loadSessionMessages(sessionId)
    }
  }

  const refreshSessions = async () => {
    try {
      const res = await fetch('/api/v1/sessions')
      if (res.ok) {
        const list: {id:string, title:string}[] = await res.json()
        setSessions(list.map(s => ({ id: s.id, title: s.title || s.id, status: 'idle' as const })))
      }
    } catch (e) {
      console.error('Failed to fetch sessions', e)
    }
  }

  const handleContextMenu = (e, sessionId) => {
    e.preventDefault()
    e.stopPropagation()
    setContextMenu({ x: e.clientX, y: e.clientY, sessionId })
  }

  const closeContextMenu = () => setContextMenu(null)

  const startRename = (sessionId) => {
    const s = sessions.find(s => s.id === sessionId)
    setRenamingId(sessionId)
    setRenameValue(s?.title ?? '')
    closeContextMenu()
  }

  const commitRename = async () => {
    const id = renamingId
    const value = renameValue.trim()
    setRenamingId(null)
    if (!id || !value) return
    if (tempIdsRef.current.has(id)) {
      setSessions(prev => prev.map(s => s.id === id ? { ...s, title: value } : s))
      return
    }
    try {
      const res = await fetch(`/api/v1/sessions/${id}/title`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: value })
      })
      if (res.ok) {
        const info = await res.json()
        setSessions(prev => prev.map(s => s.id === id ? { ...s, title: info.title || value } : s))
      }
    } catch (e) {
      console.error(e)
    }
  }

  const handleDelete = async (sessionId) => {
    closeContextMenu()
    if (!window.confirm('Delete this session?')) return
    if (tempIdsRef.current.has(sessionId)) {
      tempIdsRef.current.delete(sessionId)
      setSessions(prev => prev.filter(s => s.id !== sessionId))
      setMessagesMap(m => { const n = { ...m }; delete n[sessionId]; return n })
      if (selectedSessionId === sessionId) setSelectedSessionId('')
      return
    }
    try {
      const res = await fetch(`/api/v1/sessions/${sessionId}`, { method: 'DELETE' })
      if (res.ok || res.status === 204) {
        setSessions(prev => prev.filter(s => s.id !== sessionId))
        setMessagesMap(m => { const n = { ...m }; delete n[sessionId]; return n })
        if (selectedSessionId === sessionId) setSelectedSessionId('')
      }
    } catch (e) {
      console.error(e)
    }
  }

  const handleNewSession = () => {
    const newId = `new_chat_${Date.now()}`
    tempIdsRef.current.add(newId)
    setSessions(prev => [{ id: newId, title: 'New chat', status: 'idle' }, ...prev])
    setSelectedSessionId(newId)
    setMessagesMap(m => ({ ...m, [newId]: [] }))
  }

  const handleSend = async () => {
    if (!input.trim()) return
    // If no session is selected, create a local temp one first (same as clicking +).
    if (!selectedSessionId) {
      const newId = `new_chat_${Date.now()}`
      tempIdsRef.current.add(newId)
      setSessions(prev => [{ id: newId, title: 'New chat', status: 'idle' }, ...prev])
      setMessagesMap(m => ({ ...m, [newId]: [] }))
      setSelectedSessionId(newId)
      // Continue with the temp session we just created.
      await sendPrompt(newId)
      return
    }
    await sendPrompt(selectedSessionId)
  }

  const sendPrompt = async (id) => {
    const isTemp = tempIdsRef.current.has(id)
    let sessionId = id
    const userMsg = { role: 'user', content: input.trim() }
    const updated = [...(messagesMap[id] ?? []), userMsg]
    setMessagesMap(m => ({ ...m, [id]: updated }))
    setInput('')
    // If this is a local-only temp session, create it on the backend now (with the first prompt).
    if (isTemp) {
      sessionId = `session_${Date.now()}`
      try {
        const createRes = await fetch('/api/v1/sessions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId })
        })
        if (!createRes.ok) {
          const assistantMsg = { role: 'assistant', content: 'Failed to create session' }
          setMessagesMap(m => ({ ...m, [id]: [...(m[id] ?? []), assistantMsg] }))
          return
        }
        // Promote: move messages from temp id to real id, drop the temp entry.
        tempIdsRef.current.delete(id)
        const oldId = id
        setMessagesMap(m => {
          const msgs = m[oldId] ?? []
          const next = { ...m }
          delete next[oldId]
          next[sessionId] = msgs
          return next
        })
        setSessions(prev => prev.map(s => s.id === oldId ? { ...s, id: sessionId } : s))
        setSelectedSessionId(sessionId)
      } catch (e) {
        console.error(e)
        const assistantMsg = { role: 'assistant', content: 'Network error creating session' }
        setMessagesMap(m => ({ ...m, [id]: [...(m[id] ?? []), assistantMsg] }))
        return
      }
    }
    // Chat with the (now real) session via streaming SSE.
    try {
      const res = await fetch(`/api/v1/sessions/${sessionId}/chat/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: updated.map(m => ({ role: m.role, content: m.content })) })
      })
      if (!res.ok || !res.body) {
        const assistantMsg = { role: 'assistant', content: 'Error contacting API' }
        setMessagesMap(m => ({ ...m, [sessionId]: [...(m[sessionId] ?? []), assistantMsg] }))
        return
      }
      const assistantIdx = updated.length
      let accumulated = ''
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let gotMessage = false
      let currentTurnId = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        // Parse SSE events separated by \n\n
        const events = buffer.split('\n\n')
        buffer = events.pop() ?? ''
        for (const evt of events) {
          const lines = evt.split('\n')
          let eventType = ''
          let dataStr = ''
          for (const line of lines) {
            if (line.startsWith('event: ')) eventType = line.slice(7).trim()
            else if (line.startsWith('data: ')) dataStr = line.slice(6)
          }
          if (!dataStr || dataStr === '[DONE]') continue
          if (eventType === 'turn_start') {
            try {
              const data = JSON.parse(dataStr)
              currentTurnId = data.turnId ?? ''
            } catch {}
            setIsThinking(true)
          } else if (eventType === 'turn_end') {
            setIsThinking(false)
          } else if (eventType === 'chunk') {
            // Assistant text response
            try {
              const data = JSON.parse(dataStr)
              if (data.content != null && data.content.trim() !== '') {
                gotMessage = true
                const tid = currentTurnId
                setMessagesMap(m => {
                  const arr = [...(m[sessionId] ?? [])]
                  arr.push({ role: 'assistant', content: data.content, turnId: tid })
                  return { ...m, [sessionId]: arr }
                })
              }
            } catch {}
          } else if (eventType === 'tool_call') {
            // The LLM is requesting to run a tool
            try {
              const data = JSON.parse(dataStr)
              gotMessage = true
              const tid = currentTurnId
              setMessagesMap(m => {
                const arr = [...(m[sessionId] ?? [])]
                arr.push({
                  role: 'tool_call',
                  content: '',
                  toolCallId: data.toolCallId,
                  toolName: data.toolName,
                  description: data.description,
                  arguments: data.arguments,
                  status: 'running',
                  turnId: tid
                })
                return { ...m, [sessionId]: arr }
              })
            } catch {}
          } else if (eventType === 'tool_result' || eventType === 'tool_execution') {
            // Tool result — find the matching tool_call by toolCallId and mark it complete
            try {
              const data = JSON.parse(dataStr)
              const toolCallId = data.toolCallId
              const resultContent = data.content || data.toolResult?.sessionLog || data.toolResult?.textResultForLlm || ''
              setMessagesMap(m => {
                const arr = [...(m[sessionId] ?? [])]
                const tcIdx = arr.findIndex(msg => msg.toolCallId === toolCallId && msg.role === 'tool_call')
                if (tcIdx >= 0) {
                  arr[tcIdx] = { ...arr[tcIdx], status: 'complete', result: resultContent }
                }
                return { ...m, [sessionId]: arr }
              })
            } catch {}
          } else if (eventType === 'message') {
            // Legacy: single final message (replaces the last assistant message)
            try {
              const data = JSON.parse(dataStr)
              if (data.content != null) {
                accumulated = data.content
                gotMessage = true
                const tid = currentTurnId
                setMessagesMap(m => {
                  const arr = [...(m[sessionId] ?? [])]
                  arr[assistantIdx] = { role: 'assistant', content: accumulated, turnId: tid }
                  return { ...m, [sessionId]: arr }
                })
              }
            } catch {}
          } else {
            // Delta event (no event: prefix)
            try {
              const data = JSON.parse(dataStr)
              if (data.delta != null) {
                accumulated += data.delta
                setMessagesMap(m => {
                  const arr = [...(m[sessionId] ?? [])]
                  arr[assistantIdx] = { role: 'assistant', content: accumulated }
                  return { ...m, [sessionId]: arr }
                })
              }
            } catch {}
          }
        }
      }
      setIsThinking(false)
      if (!gotMessage && !accumulated) {
        setMessagesMap(m => ({ ...m, [sessionId]: [...(m[sessionId] ?? []), { role: 'assistant', content: '(no response)' }] }))
      }
      // Copilot materializes the session + summary on first prompt; re-fetch to reflect it.
      refreshSessions()
    } catch (e) {
      console.error(e)
      setIsThinking(false)
      const assistantMsg = { role: 'assistant', content: 'Network error' }
      setMessagesMap(m => ({ ...m, [sessionId]: [...(m[sessionId] ?? []), assistantMsg] }))
    }
  }
  
  const messages = messagesMap[selectedSessionId] ?? []
  const isEmptyState = !selectedSessionId || (tempIdsRef.current.has(selectedSessionId) && messages.length === 0)

  const persistProviders = (newProviders) => {
    setProviders(newProviders)
    try { localStorage.setItem('providers', JSON.stringify(newProviders)) } catch {}
  }
  const persistDefaultProvider = (name) => {
    setDefaultProviderName(name)
    try { localStorage.setItem('defaultProviderName', name) } catch {}
  }
  const handleSetDefaultProvider = (name) => persistDefaultProvider(name)
  const handleRemoveProvider = (name) => {
    const np = providers.filter(p => p.name !== name)
    persistProviders(np)
    if (defaultProviderName === name && np.length > 0) persistDefaultProvider(np[0].name)
  }
  const handleAddProvider = () => {
    persistProviders([...providers, { name: 'New provider', type: 'openai-compatible', baseUrl: '', apiKey: '', wireApi: 'chat', defaultModel: '', models: [] }])
  }
  const handleProviderBlur = () => { persistProviders(providers) }
  const handleProviderNameChange = (index, newName) => {
    const oldName = providers[index].name
    persistProviders(providers.map((p, i) => i === index ? { ...p, name: newName } : p))
    if (oldName === defaultProviderName) persistDefaultProvider(newName)
  }

  const startGithubLogin = async () => {
    setGithubAuth({ status: 'loading', userCode: '', verificationUri: '', deviceCode: '', interval: 5, error: '', username: '' })
    try {
      const res = await fetch('/api/v1/auth/github/device')
      if (res.ok) {
        const data = await res.json()
        setGithubAuth({ status: 'pending', userCode: data.userCode, verificationUri: data.verificationUri, deviceCode: data.deviceCode, interval: data.interval, error: '', username: '' })
        pollGithubToken(data.deviceCode, data.interval)
      } else {
        setGithubAuth({ status: 'error', userCode: '', verificationUri: '', deviceCode: '', interval: 5, error: 'Failed to start device flow', username: '' })
      }
    } catch (e) {
      setGithubAuth({ status: 'error', userCode: '', verificationUri: '', deviceCode: '', interval: 5, error: 'Network error', username: '' })
    }
  }

  const pollGithubToken = async (deviceCode, interval) => {
    try {
      const res = await fetch('/api/v1/auth/github/poll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deviceCode, interval })
      })
      if (res.ok) {
        const data = await res.json()
        if (data.status === 'success') {
          try {
            const statusRes = await fetch('/api/v1/auth/github/status')
            if (statusRes.ok) {
              const sd = await statusRes.json()
              setGithubAuth({ status: 'success', userCode: '', verificationUri: '', deviceCode: '', interval: 5, error: '', username: sd.username || '' })
            } else {
              setGithubAuth({ status: 'success', userCode: '', verificationUri: '', deviceCode: '', interval: 5, error: '', username: '' })
            }
          } catch {
            setGithubAuth({ status: 'success', userCode: '', verificationUri: '', deviceCode: '', interval: 5, error: '', username: '' })
          }
        } else if (data.status === 'pending') {
          setTimeout(() => pollGithubToken(deviceCode, interval), 2000)
        }
      }
    } catch (e) {
      setTimeout(() => pollGithubToken(deviceCode, interval), 5000)
    }
  }

  const checkGithubStatus = async () => {
    try {
      const res = await fetch('/api/v1/auth/github/status')
      if (res.ok) {
        const data = await res.json()
        if (data.authenticated) {
          setGithubAuth({ status: 'success', userCode: '', verificationUri: '', deviceCode: '', interval: 5, error: '', username: data.username || '' })
        }
      }
    } catch (e) {
      console.error('Status check failed', e)
    }
  }

  const logoutGithub = async () => {
    try {
      await fetch('/api/v1/auth/github/logout', { method: 'POST' })
      setGithubAuth({ status: 'idle', userCode: '', verificationUri: '', deviceCode: '', interval: 5, error: '', username: '' })
    } catch (e) {
      console.error('Logout failed', e)
    }
  }

  useEffect(() => {
    if (showSettings && settingsTab === 'github') {
      checkGithubStatus()
    }
  }, [showSettings, settingsTab])

  return (
    <>
    {debugMode && (
      <div className="debug-header">
        <select className="debug-select" value={debugComponent} onChange={e => setDebugComponent(e.target.value)}>
          <option value="">— Select component to highlight —</option>
          <option value="message user|message assistant|message tool-call">UserMessage / AssistantMessage / ToolCallMessage</option>
          <option value="tool-call-card">ToolCallMessage (card)</option>
          <option value="tool-call-header">ToolCallMessage (header)</option>
          <option value="tool-call-body">ToolCallMessage (body)</option>
          <option value="thinking-indicator">ThinkingIndicator</option>
          <option value="input-area|input-wrapper">ChatInput</option>
          <option value="messages">Messages</option>
          <option value="empty-state|empty-state-content">EmptyState</option>
          <option value="sidebar|sidebar-header|sidebar-icons">SidebarHeader</option>
          <option value="collapsible-section|section-header|section-content">CollapsibleSection</option>
          <option value="chat-header|chat-header-title">ChatHeader</option>
          <option value="session-item">SessionItem</option>
          <option value="chat-area">App (chat-area)</option>
        </select>
        {debugComponent && <span className="debug-label">Highlighting: {debugComponent.split('|').map(c => `.${c}`).join(' / ')}</span>}
      </div>
    )}
    <div className={`copilot-app ${debugMode ? 'debug-mode' : ''}`}>
      <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''} ${isMobile && sidebarVisible ? 'visible' : ''}`}>
        <SidebarHeader 
          sidebarCollapsed={sidebarCollapsed} 
          onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)} 
          isMobile={isMobile}
          onCloseMobile={() => setSidebarVisible(false)}
          onOpenMobile={() => {
            setSidebarVisible(true);
            setSidebarCollapsed(false);
          }}
          onOpenSettings={() => setShowSettings(true)}
        />
        {!sidebarCollapsed && (
          <CollapsibleSection 
            title="CHAT" 
            isCollapsed={chatCollapsed}
            onToggle={() => setChatCollapsed(!chatCollapsed)}
            showNewButton={true}
            onNew={handleNewSession}
          >
            <div className="sessions-list">
              {sessions.map(s => (
                <SessionItem 
                  key={s.id}
                  name={s.title}
                  isActive={selectedSessionId === s.id}
                  status={s.status}
                  onClick={() => handleSessionClick(s.id)}
                  onContextMenu={(e) => handleContextMenu(e, s.id)}
                  renaming={renamingId === s.id}
                  renameValue={renameValue}
                  onRenameChange={setRenameValue}
                  onRenameCommit={commitRename}
                  onRenameCancel={() => setRenamingId(null)}
                />
              ))}
            </div>
          </CollapsibleSection>
        )}
      </aside>
      
      <main 
        className="chat-area"
        onClick={() => {
          if (isMobile && sidebarVisible) {
            setSidebarVisible(false);
          }
        }}
      >
        <ChatHeader title={sessions.find(s => s.id === selectedSessionId)?.title || selectedSessionId || 'No session'} onToggleSidebar={() => setSidebarVisible(!sidebarVisible)} isMobile={isMobile} />
        {isEmptyState ? (
          <EmptyState
            inputProps={{
              value: input,
              onChange: e => setInput(e.target.value),
              placeholder: 'Are you quite finished...'
            }}
            onSend={handleSend}
            thinking={isThinking}
          />
        ) : (
          <Messages 
            messages={messages}
            inputProps={{
              value: input,
              onChange: e => setInput(e.target.value),
              placeholder: 'Are you quite finished...'
            }}
            onSend={handleSend}
            thinking={isThinking}
          />
        )}
      </main>

      {contextMenu && (
        <>
          <div className="context-menu-overlay" onClick={closeContextMenu} onContextMenu={(e) => { e.preventDefault(); closeContextMenu() }} />
          <div className="context-menu" style={{ left: contextMenu.x, top: contextMenu.y }}>
            <button className="context-menu-item" onClick={() => startRename(contextMenu.sessionId)}>Rename</button>
            <button className="context-menu-item danger" onClick={() => handleDelete(contextMenu.sessionId)}>Delete</button>
          </div>
        </>
      )}

      {showSettings && (
        <div className="settings-overlay" onClick={() => setShowSettings(false)}>
          <div className={`settings-dialog ${isMobile ? 'mobile' : ''}`} onClick={e => e.stopPropagation()}>
            <button className="settings-close-btn" onClick={() => setShowSettings(false)}>✕</button>
            <SettingsSidebar
              items={settingsMenuItems}
              activeTab={settingsTab}
              onTabChange={setSettingsTab}
              isMobile={isMobile}
              visible={settingsSidebarVisible}
              onBack={() => setSettingsSidebarVisible(false)}
            />
            {isMobile && settingsSidebarVisible && (
              <div className="settings-sidebar-overlay" onClick={() => setSettingsSidebarVisible(false)} />
            )}
            <SettingsPanel title={settingsTabTitles[settingsTab] || 'Settings'} isMobile={isMobile} onOpenSidebar={() => setSettingsSidebarVisible(true)}>
              {settingsTab === 'github' && (
                <>
                  {githubAuth.status === 'idle' && (
                    <SettingsItem header="GitHub Login" description="Log in to GitHub using the OAuth device flow. You'll be given a code to enter at github.com/login/device.">
                      <button className="settings-btn" onClick={startGithubLogin}>Login with GitHub</button>
                    </SettingsItem>
                  )}
                  {githubAuth.status === 'loading' && (
                    <SettingsItem header="GitHub Login" description="Starting device flow...">
                      <span className="settings-pending">Starting...</span>
                    </SettingsItem>
                  )}
                  {githubAuth.status === 'pending' && (
                    <SettingsItem header="Authorize on GitHub" description="Open the link below and enter the code to log in.">
                      <div className="device-flow-code">
                        <span className="device-code">{githubAuth.userCode}</span>
                        <a href={githubAuth.verificationUri} target="_blank" rel="noopener noreferrer" className="device-link">{githubAuth.verificationUri}</a>
                        <span className="device-pending">Waiting for authorization...</span>
                      </div>
                    </SettingsItem>
                  )}
                  {githubAuth.status === 'success' && (
                    <SettingsItem header={<>Logged in as <em className="settings-username">{githubAuth.username || 'GitHub user'}</em></>} description="You are authenticated with GitHub.">
                      <button className="settings-btn danger" onClick={logoutGithub}>Log out</button>
                    </SettingsItem>
                  )}
                  {githubAuth.status === 'error' && (
                    <SettingsItem header="GitHub Login" description={`Login failed: ${githubAuth.error}`}>
                      <button className="settings-btn" onClick={startGithubLogin}>Try again</button>
                    </SettingsItem>
                  )}
                </>
              )}
              {settingsTab === 'providers' && (
                <div className="providers-settings">
                  <SettingsItem header="Default provider" description="Provider used for new sessions when none is specified">
                    <select className="settings-select" value={defaultProviderName} onChange={e => handleSetDefaultProvider(e.target.value)}>
                      {providers.map(p => (
                        <option key={p.name} value={p.name}>{p.name || '(unnamed)'}{p.name === defaultProviderName ? ' ★' : ''}</option>
                      ))}
                    </select>
                  </SettingsItem>
                  <div className="provider-divider" />
                  <div className="provider-section-header">
                    <span className="provider-section-label">Configured providers</span>
                    <button className="provider-add-inline-btn" onClick={handleAddProvider}>+</button>
                  </div>
                  {providers.map((p, i) => (
                    <ProviderCard
                      key={i}
                      provider={p}
                      isDefault={p.name === defaultProviderName}
                      onSetDefault={() => handleSetDefaultProvider(p.name)}
                      onRemove={() => handleRemoveProvider(p.name)}
                      onBlur={handleProviderBlur}
                      onNameChange={e => handleProviderNameChange(i, e.target.value)}
                    />
                  ))}
                </div>
              )}
              {settingsTab === 'mcp' && (
                <>
                  <SettingsItem header="MCP servers" description="Model Context Protocol servers configured for the agent">
                    <p className="settings-empty">No MCP servers configured.</p>
                  </SettingsItem>
                  <SettingsItem header="Add MCP server" description="Add a new MCP server by name">
                    <input type="text" className="settings-input" placeholder="server-name" onChange={() => {}} />
                  </SettingsItem>
                </>
              )}
            </SettingsPanel>
          </div>
        </div>
      )}
    </div>
    </>
  )
}

export default App
