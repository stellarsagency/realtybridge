import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, Info, Lock, MessageSquare, Send, ShieldCheck } from 'lucide-react'
import { useStore } from '../store'
import { Avatar, Badge, Empty } from '../components/UI'
import { ago, cx } from '../lib'

export function Chat() {
  const { state, session, org, sendMessage, markThreadRead } = useStore()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [active, setActive] = useState<string | null>(params.get('t'))
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const bodyRef = useRef<HTMLDivElement>(null)
  const role = session?.role || 'broker'

  const threads = useMemo(
    () => state.threads
      .filter((t) => t.orgIds.includes(session?.orgId || ''))
      .sort((a, b) => b.lastAt.localeCompare(a.lastAt)),
    [state.threads, session?.orgId],
  )

  useEffect(() => {
    if (active) markThreadRead(active)
  }, [active])

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight
  }, [active, state.threads])

  const thread = threads.find((t) => t.id === active)
  const other = thread ? org(thread.orgIds.find((id) => id !== session?.orgId)) : undefined
  const project = thread?.projectId ? state.projects.find((p) => p.id === thread.projectId) : undefined

  const send = (value?: string) => {
    if (!thread) return
    const msg = value ?? text
    const res = sendMessage(thread.id, msg)
    if (!res.ok) { setError(res.reason || 'Message blocked.'); return }
    setText('')
    setError('')
  }

  return (
    <div className="page" style={{ paddingBottom: 30 }}>
      <div className="page-head" style={{ marginBottom: 16 }}>
        <div>
          <div className="eyebrow">{role === 'broker' ? 'Broker' : 'Developer'} workspace · secure channel</div>
          <h1>Messages.</h1>
          <div className="sub">Contact details stay hidden. Marketing material and terms are shared inside the platform.</div>
        </div>
        <Badge tone="ok" icon={<ShieldCheck size={12} />}>End-to-end moderated</Badge>
      </div>

      <div className={cx('chat-shell', active && 'thread-open')}>
        <div className="chat-list">
          <div className="chat-list-head">
            <div className="row between">
              <span className="b sm">Conversations</span>
              <span className="xs faint">{threads.length}</span>
            </div>
          </div>
          {threads.length === 0 && <Empty title="No conversations yet" text="A channel opens when a collaboration is accepted." />}
          {threads.map((t) => {
            const o = org(t.orgIds.find((id) => id !== session?.orgId))
            const p = t.projectId ? state.projects.find((x) => x.id === t.projectId) : null
            const last = t.messages[t.messages.length - 1]
            const unread = t.unreadFor.includes(session?.orgId || '')
            return (
              <div key={t.id} className={cx('chat-item', t.id === active && 'on')} onClick={() => { setActive(t.id); setError('') }}>
                <Avatar name={o?.name || '—'} hue={o?.hue || 0} size="sm" />
                <div className="grow" style={{ minWidth: 0 }}>
                  <div className="row between">
                    <span className="t" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{o?.name}</span>
                    <span className="xs faint">{ago(t.lastAt)}</span>
                  </div>
                  <div className="p">{p ? p.name : 'General'}</div>
                  <div className="msg">{last ? (last.system ? last.text : last.text) : 'No messages yet'}</div>
                </div>
                {unread && <span className="unread" />}
              </div>
            )
          })}
        </div>

        <div className="chat-main">
          {!thread && (
            <div style={{ flex: 1, display: 'grid', placeItems: 'center' }}>
              <Empty icon={<MessageSquare size={20} />} title="Select a conversation" text="Your developer channels appear here." />
            </div>
          )}
          {thread && (
            <>
              <div className="chat-head">
                <button className="icon-btn" style={{ width: 30, height: 30 }} onClick={() => setActive(null)}><ArrowLeft size={14} /></button>
                <Avatar name={other?.name || '—'} hue={other?.hue || 0} size="sm" />
                <div className="grow" style={{ minWidth: 0 }}>
                  <div className="b sm">{other?.name}</div>
                  <div className="xs muted">{other?.verified ? 'Verified' : 'Partner'} · responds in ~{other?.responseHrs || 3}h</div>
                </div>
                {project && (
                  <button className="btn btn-sm" onClick={() => navigate(role === 'broker' ? `/broker/projects/${project.id}` : `/developer/projects/${project.id}`)}>
                    {project.name} <ArrowUpRight size={12} />
                  </button>
                )}
              </div>

              <div className="chat-security">
                <Lock size={13} /> Contact details are masked. Phone numbers, emails and links are blocked automatically.
              </div>

              <div className="chat-body" ref={bodyRef}>
                {thread.messages.length === 0 && (
                  <div className="center xs faint" style={{ margin: 'auto' }}>
                    This channel is new. Say hello and share the marketing kit.
                  </div>
                )}
                {thread.messages.map((m) => {
                  if (m.system) return <div key={m.id} className={cx('bubble system', m.blocked && 'blocked')}>{m.text}</div>
                  const mine = m.from === session?.orgId
                  return (
                    <div key={m.id} className={cx('bubble', mine ? 'mine' : 'theirs')}>
                      {m.text}
                      <div className="when">{mine ? 'You' : org(m.from)?.rep || 'Partner'} · {ago(m.at)}</div>
                    </div>
                  )
                })}
              </div>

              {error && <div className="chat-error">{error}</div>}
              <div className="chat-composer">
                <input
                  className="input"
                  placeholder="Write a message…"
                  value={text}
                  onChange={(e) => { setText(e.target.value); setError('') }}
                  onKeyDown={(e) => { if (e.key === 'Enter') send() }}
                />
                <button className="btn btn-dark" onClick={() => send()}><Send size={14} /> Send</button>
              </div>
              <div className="row" style={{ gap: 7, padding: '0 14px 12px' }}>
                <button className="pill" onClick={() => send(`I've shared the approved marketing kit for ${project?.name || 'this project'} with my client.`)}>
                  Share marketing kit
                </button>
                <button className="pill" onClick={() => send('Could we arrange a call through the platform to discuss availability?')}>
                  Request a call
                </button>
                <span className="grow" />
                <span className="xs faint row" style={{ gap: 4 }}><Info size={11} /> Moderated</span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
