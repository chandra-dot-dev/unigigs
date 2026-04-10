'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { UserAvatar } from '@/components/user-avatar'
import { Button } from '@/components/ui/button'
import { Send, MessageSquare } from 'lucide-react'
import { sendMessage } from '@/app/actions/profile'
import type { Message } from '@/lib/db/schema'

interface ConversationPartner {
  id: string
  fullName: string | null
  avatarUrl: string | null
}

interface EnrichedMessage extends Message {
  sender?: {
    id: string
    fullName: string | null
    avatarUrl: string | null
  }
}

interface Props {
  currentProfileId: string
  initialConversations: ConversationPartner[]
}

export function MessagesClient({ currentProfileId, initialConversations }: Props) {
  const [conversations, setConversations] = useState(initialConversations)
  const [activePartner, setActivePartner] = useState<ConversationPartner | null>(
    initialConversations[0] ?? null
  )
  const [messages, setMessages] = useState<EnrichedMessage[]>([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [newRecipientId, setNewRecipientId] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  const fetchMessages = useCallback(async (partnerId: string) => {
    try {
      const res = await fetch(`/api/messages?partner=${partnerId}`)
      if (!res.ok) return
      const data = await res.json()
      setMessages(data)
    } catch (e) {
      console.error('Failed to fetch messages:', e)
    }
  }, [])

  useEffect(() => {
    if (!activePartner) return
    
    // Initial fetch
    fetchMessages(activePartner.id)

    // Fallback polling since we removed Supabase realtime for Neon migration
    // In a production app, use Server-Sent Events (SSE) or WebSockets
    const interval = setInterval(() => {
      fetchMessages(activePartner.id)
    }, 5000)

    return () => clearInterval(interval)
  }, [activePartner, fetchMessages])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault()
    if (!activePartner || !input.trim()) return
    setSending(true)

    const content = input.trim()
    setInput('')

    // Immediately push to UI for fast response
    const optimisticMsg: EnrichedMessage = {
      id: crypto.randomUUID(),
      senderId: currentProfileId,
      receiverId: activePartner.id,
      content,
      read: false,
      createdAt: new Date(),
    }
    setMessages((prev) => [...prev, optimisticMsg])

    const res = await sendMessage(activePartner.id, content)
    if (res?.error) {
      // Basic error handling for optimistic UI failure
      setMessages((prev) => prev.filter((m) => m.id !== optimisticMsg.id))
      console.error('Send error:', res.error)
    } else {
      // Re-fetch to ensure sync
      fetchMessages(activePartner.id)
    }

    setSending(false)
  }

  return (
    <div className="h-[calc(100vh-8rem)] flex rounded-2xl border border-border overflow-hidden bg-card">
      {/* Sidebar — conversation list */}
      <div className="w-64 border-r border-border flex flex-col shrink-0">
        <div className="px-4 py-4 border-b border-border">
          <h1 className="font-bold text-base">Messages</h1>
        </div>

        <div className="flex-1 overflow-y-auto py-2">
          {conversations.length === 0 ? (
            <p className="text-xs text-muted-foreground px-4 py-6 text-center">
              No conversations yet.
            </p>
          ) : (
            conversations.map((partner) => (
              <button
                key={partner.id}
                onClick={() => setActivePartner(partner)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/50 ${
                  activePartner?.id === partner.id ? 'bg-violet-500/10' : ''
                }`}
                id={`convo-${partner.id}`}
              >
                <UserAvatar profile={{ fullName: partner.fullName, avatarUrl: partner.avatarUrl ?? null }} size="sm" />
                <span className="text-sm font-medium truncate flex-1">
                  {partner.fullName ?? 'Unknown'}
                </span>
              </button>
            ))
          )}
        </div>

        {/* New message — enter user ID */}
        <div className="border-t border-border p-3">
          <p className="text-xs text-muted-foreground mb-1.5">Start new conversation</p>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const id = newRecipientId.trim()
              if (!id) return
              const fake = { id, fullName: id.slice(0, 8), avatarUrl: null }
              if (!conversations.find((c) => c.id === id)) {
                setConversations((prev) => [fake, ...prev])
              }
              setActivePartner(fake)
              setNewRecipientId('')
            }}
            className="flex gap-1.5"
          >
            <input
              value={newRecipientId}
              onChange={(e) => setNewRecipientId(e.target.value)}
              placeholder="User ID…"
              className="flex-1 min-w-0 h-8 rounded-md border border-input bg-background px-2 text-xs focus:outline-none focus:ring-2 focus:ring-ring"
              id="new-convo-input"
            />
            <Button type="submit" size="sm" variant="outline" className="h-8 px-2">
              <Send className="w-3 h-3" />
            </Button>
          </form>
        </div>
      </div>

      {/* Chat area */}
      {activePartner ? (
        <div className="flex-1 flex flex-col min-w-0">
          {/* Chat header */}
          <div className="px-5 py-4 border-b border-border flex items-center gap-3">
            <UserAvatar profile={{ fullName: activePartner.fullName, avatarUrl: activePartner.avatarUrl ?? null }} size="sm" />
            <span className="font-semibold text-sm">{activePartner.fullName ?? 'User'}</span>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
            {messages.length === 0 && (
              <p className="text-center text-sm text-muted-foreground py-12">
                No messages yet — say hello!
              </p>
            )}
            {messages.map((msg) => {
              const isMine = msg.senderId === currentProfileId
              return (
                <div
                  key={msg.id}
                  className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[70%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                      isMine
                        ? 'bg-gradient-to-br from-violet-600 to-indigo-600 text-white rounded-br-sm'
                        : 'bg-muted text-foreground rounded-bl-sm'
                    }`}
                  >
                    {msg.content}
                    <div
                      className={`text-[10px] mt-1 ${isMine ? 'text-white/60' : 'text-muted-foreground'}`}
                    >
                      {new Date(msg.createdAt).toLocaleTimeString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>
                </div>
              )
            })}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={handleSendMessage}
            className="px-5 py-4 border-t border-border flex items-center gap-3"
            id="message-form"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type a message…"
              disabled={sending}
              className="flex-1 h-10 rounded-xl border border-input bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
              id="message-input"
              autoComplete="off"
            />
            <Button
              type="submit"
              disabled={!input.trim() || sending}
              size="sm"
              className="h-10 w-10 p-0 bg-gradient-to-br from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white border-0 shadow-sm shadow-violet-500/20"
              id="message-send-btn"
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
          <MessageSquare className="w-12 h-12 text-muted-foreground/30 mb-4" />
          <p className="font-semibold text-muted-foreground">No conversation selected</p>
          <p className="text-sm text-muted-foreground/70 mt-1">
            Choose a conversation or start a new one.
          </p>
        </div>
      )}
    </div>
  )
}
