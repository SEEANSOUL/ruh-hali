/* eslint-disable react-hooks/exhaustive-deps */
'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { MessageCircle, Send, X } from 'lucide-react'
import client, {
  COLLECTIONS,
  DATABASE_ID,
  databases,
  generateId,
} from '@/lib/appwrite'
import { useBoardStore } from '@/store/boardStore'

type ChatWidgetProps = {
  boardId: string
}

type ChatMessage = {
  id: string
  boardId: string
  senderId: string
  senderName: string
  text: string
  createdAt: string
  pending?: boolean
}

const formatTime = (isoDate: string) => {
  try {
    const date = new Date(isoDate)
    return date.toLocaleTimeString('tr-TR', {
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch (error) {
    return ''
  }
}

export default function ChatWidget({ boardId }: ChatWidgetProps) {
  const { currentUser, currentBoard } = useBoardStore()
  const [isOpen, setIsOpen] = useState(false)
  const [inputValue, setInputValue] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isSending, setIsSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement | null>(null)

  const isMember = useMemo(() => {
    if (!currentBoard || !currentUser) return false
    return currentBoard.members?.includes(currentUser.$id)
  }, [currentBoard, currentUser])

  useEffect(() => {
    if (!boardId || !DATABASE_ID || !COLLECTIONS.MESSAGES) return

    const fetchMessages = async () => {
      setIsLoading(true)
      setError(null)

      try {
        const { Query } = await import('appwrite')
        const response = await databases.listDocuments(DATABASE_ID, COLLECTIONS.MESSAGES, [
          Query.equal('boardId', boardId),
          Query.orderAsc('$createdAt'),
          Query.limit(200),
        ])

        const parsed = response.documents.map((doc: any) => ({
          id: doc.$id,
          boardId: doc.boardId,
          senderId: doc.senderId,
          senderName: doc.senderName,
          text: doc.text,
          createdAt: doc.createdAt || doc.$createdAt,
        })) as ChatMessage[]

        setMessages(parsed)
      } catch (err) {
        console.error('Board chat fetch error:', err)
        setError('Mesajlar yüklenemedi.')
      } finally {
        setIsLoading(false)
      }
    }

    fetchMessages()
  }, [boardId])

  useEffect(() => {
    if (!boardId || !DATABASE_ID || !COLLECTIONS.MESSAGES) return

    const unsubscribe = client.subscribe(
      `databases.${DATABASE_ID}.collections.${COLLECTIONS.MESSAGES}.documents`,
      (payload) => {
        if (!payload?.events || !payload.payload) return
        const doc = payload.payload as any
        if (doc.boardId !== boardId) return

        if (payload.events.some((event: string) => event.endsWith('.create'))) {
          setMessages((prev) => {
            if (prev.some((message) => message.id === doc.$id)) return prev
            return [
              ...prev,
              {
                id: doc.$id,
                boardId: doc.boardId,
                senderId: doc.senderId,
                senderName: doc.senderName,
                text: doc.text,
                createdAt: doc.createdAt || doc.$createdAt,
              },
            ]
          })
        }
      }
    )

    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe()
      } else if (unsubscribe && 'close' in unsubscribe) {
        ;(unsubscribe as { close: () => void }).close()
      }
    }
  }, [boardId])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isOpen])

  const handleSendMessage = async () => {
    const trimmed = inputValue.trim()
    if (!trimmed) return

    if (!currentUser) {
      alert('Mesaj göndermek için giriş yapmalısınız.')
      return
    }

    if (!isMember) {
      alert('Sadece board üyeleri mesaj gönderebilir.')
      return
    }

    if (!DATABASE_ID || !COLLECTIONS.MESSAGES) {
      alert('Mesajlaşma yapılandırması eksik. Lütfen yöneticinizle iletişime geçin.')
      return
    }

    const tempId = `temp-${Date.now()}`
    const now = new Date().toISOString()

    const optimisticMessage: ChatMessage = {
      id: tempId,
      boardId,
      senderId: currentUser.$id,
      senderName: currentUser.name,
      text: trimmed,
      createdAt: now,
      pending: true,
    }

    setMessages((prev) => [...prev, optimisticMessage])
    setInputValue('')
    setIsSending(true)

    try {
      await databases.createDocument(DATABASE_ID, COLLECTIONS.MESSAGES, generateId(), {
        boardId,
        senderId: currentUser.$id,
        senderName: currentUser.name,
        text: trimmed,
        createdAt: now,
      })
    } catch (err) {
      console.error('Board chat send error:', err)
      setMessages((prev) => prev.filter((message) => message.id !== tempId))
      setInputValue(trimmed)
      alert('Mesaj gönderilemedi. Lütfen tekrar deneyin.')
    } finally {
      setIsSending(false)
    }
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    handleSendMessage()
  }

  const renderMessageBubble = (message: ChatMessage) => {
    const isSelf = message.senderId === currentUser?.$id
    return (
      <div key={message.id} className={`flex ${isSelf ? 'justify-end' : 'justify-start'}`}>
        <div
          className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm shadow-lg ${
            isSelf
              ? 'rounded-br-sm bg-emerald-500/90 text-white'
              : 'rounded-bl-sm border border-white/10 bg-white/10 text-white/80 backdrop-blur'
          }`}
        >
          {!isSelf && (
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-white/60">
              {message.senderName}
            </p>
          )}
          <p className="whitespace-pre-wrap break-words">{message.text}</p>
          <div className="mt-1 flex items-center justify-end gap-2">
            <span className="text-[10px] uppercase tracking-wide text-white/60">
              {formatTime(message.createdAt)}
            </span>
            {message.pending && (
              <span className="text-[10px] text-white/50">Gönderiliyor...</span>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="pointer-events-none fixed bottom-6 left-6 z-50 flex flex-col items-start gap-3 text-white sm:pointer-events-auto">
      {isOpen && (
        <div className="w-72 overflow-hidden rounded-3xl border border-white/10 bg-[#101010]/95 shadow-[0_18px_70px_rgba(0,0,0,0.65)] backdrop-blur sm:w-80">
          <div className="flex items-center justify-between border-b border-white/10 bg-white/5 px-4 py-3">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-emerald-500/20">
                <MessageCircle className="h-5 w-5 text-emerald-300" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
                  {currentBoard?.name || 'Takım Sohbeti'}
                </p>
                <p className="text-xs text-emerald-200/80">
                  {isMember ? 'Üyeler arası sohbet' : 'Sadece üyeler mesaj gönderebilir'}
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="rounded-full p-1 transition hover:bg-white/10"
              aria-label="Sohbet penceresini kapat"
            >
              <X className="h-4 w-4 text-white/70" />
            </button>
          </div>

          <div className="flex h-72 flex-col bg-gradient-to-br from-[#111111] via-[#101010] to-[#080808]">
            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-5">
              {isLoading && (
                <p className="text-center text-sm text-white/50">Mesajlar yükleniyor...</p>
              )}
              {!isLoading && messages.length === 0 && (
                <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/60">
                  Bu board için henüz mesaj yok. İlk mesajı siz yazın!
                </div>
              )}
              {messages.map((message) => renderMessageBubble(message))}
              <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSubmit} className="border-t border-white/10 p-3">
              <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-black/40 px-3 py-2 focus-within:border-white/30">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(event) => setInputValue(event.target.value)}
                  placeholder={
                    isMember
                      ? 'Mesajınızı yazın...'
                      : 'Mesaj göndermek için üye olmalısınız.'
                  }
                  disabled={!isMember || isSending}
                  className="flex-1 bg-transparent text-sm text-white placeholder-white/40 outline-none disabled:cursor-not-allowed disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={!isMember || isSending || inputValue.trim().length === 0}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/90 text-white transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
                  aria-label="Mesaj gönder"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
              {error && (
                <p className="mt-2 text-center text-xs text-red-300">{error}</p>
              )}
            </form>
          </div>
        </div>
      )}

      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="pointer-events-auto flex items-center gap-3 rounded-full border border-emerald-500/20 bg-emerald-500/15 px-4 py-2 shadow-[0_12px_40px_rgba(16,185,129,0.35)] transition hover:translate-y-[-2px] hover:border-emerald-400/40 hover:bg-emerald-500/20"
          aria-label="Sohbet penceresini aç"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/90 text-white">
            <MessageCircle className="h-5 w-5" />
          </div>
          <div className="hidden flex-col text-left sm:flex">
            <span className="text-sm font-semibold text-white">Takım Sohbeti</span>
            <span className="text-xs text-white/70">Üyelerle mesajlaşın</span>
          </div>
        </button>
      )}
    </div>
  )
}

