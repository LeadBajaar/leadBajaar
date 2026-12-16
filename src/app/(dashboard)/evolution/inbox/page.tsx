'use client'

import { useEffect, useState, useRef, useCallback, useLayoutEffect } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import {
  Send, Phone, Video, Search, Loader2,
  MoreVertical, Info, Clock,
  CheckCheck, MessageSquare, AlertCircle,
  ChevronLeft, X,
  Sparkles, Zap, ShieldCheck,
  Paperclip, Smile, ExternalLink, Trash2,
  Bot, BotOff, SlidersHorizontal
} from 'lucide-react'
import {
  evolutionApi
} from '@/lib/api'
import { format } from 'date-fns'
import { RoleGuard } from '@/components/RoleGuard'
import { AiDraftBar } from './AiDraftBar'
import { AiControlsDialog } from './AiControlsDialog'
import { toast } from 'sonner'
import { getAgentColor } from '@/utils/agentColors'

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    Echo: any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    Pusher: any;
  }
}

interface Message {
  id: string | number
  content: string
  sender: 'user' | 'agent'
  time: string
  created_at: string
  status?: 'pending' | 'sent' | 'delivered' | 'read' | 'failed'
  metadata?: unknown
  direction?: 'inbound' | 'outbound'
  media_url?: string | null
  message_type?: string
}

interface ChatUser {
  id: string | number;
  name: string;
  phone?: string;
  email: string;
  avatar: string;
  company: string;
  location: string;
  last_message?: Message;
  unread_count?: number;
}

interface Chat {
  id: string | number;
  user: ChatUser;
  messages: Message[];
  status: 'active' | 'inactive';
  lastActive: string;
  priority: 'high' | 'medium' | 'low';
  is_bot_active?: boolean;
}

export default function LiveChatPage() {
  const [aiControlsOpen, setAiControlsOpen] = useState(false)
  const [activeChat, setActiveChat] = useState<Chat | null>(null)
  const [message, setMessage] = useState('')
  const [chats, setChats] = useState<Chat[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoadingChats, setIsLoadingChats] = useState(true)
  const [isLoadingMessages, setIsLoadingMessages] = useState(false)
  const [showUserDetails, setShowUserDetails] = useState(false)
  const unreadMessages = chats.reduce((acc, chat) => acc + (chat.user.unread_count || 0), 0)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const isInitialScrollRef = useRef(true)

  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [isFetchingMore, setIsFetchingMore] = useState(false)
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState(searchQuery)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery)
    }, 500)
    return () => clearTimeout(handler)
  }, [searchQuery])

  const formatMessageTime = (timestamp: string | Date | undefined): string => {
    if (!timestamp) return ''
    try {
      const date = typeof timestamp === 'string' ? new Date(timestamp) : timestamp
      return format(date, 'hh:mm a')
    } catch {
      return ''
    }
  }

  const formatLastActive = (timestamp: string | undefined): string => {
    if (!timestamp) return 'Never'
    const date = new Date(timestamp)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    if (diff < 60000) return 'Just now'
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m`
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h`
    return format(date, 'MMM d')
  }

  const [messagesPage, setMessagesPage] = useState(1)
  const [hasMoreMessages, setHasMoreMessages] = useState(true)

  const scrollViewportRef = useRef<HTMLDivElement | null>(null);
  const previousScrollHeightRef = useRef<number>(0);
  const isFetchingOlderRef = useRef<boolean>(false);

  useLayoutEffect(() => {
    if (isFetchingOlderRef.current && scrollViewportRef.current) {
      const newScrollHeight = scrollViewportRef.current.scrollHeight;
      scrollViewportRef.current.scrollTop += (newScrollHeight - previousScrollHeightRef.current);
      isFetchingOlderRef.current = false;
    }
  }, [messages])

  const fetchChatMessages = useCallback(async (chatId: string | number, pageNum = 1, showLoader = true) => {
    try {
      if (showLoader && pageNum === 1) {
        setIsLoadingMessages(true)
        isInitialScrollRef.current = true
      }
      let messagesData: any = await evolutionApi.getMessages(Number(chatId), pageNum)
      let rawData = messagesData?.data || messagesData;

      if (rawData && Array.isArray(rawData)) {
        if (rawData.length < 25) setHasMoreMessages(false);
        const formatted = rawData.map((msg: Record<string, unknown>) => ({
          id: (msg.id as string | number | undefined) || Math.random(),
          content: (msg.message as string | undefined) || '',
          metadata: msg.raw_data,
          sender: (msg.direction === 'outgoing' ? 'agent' : 'user') as 'user' | 'agent',
          time: formatMessageTime(msg.created_at as string | undefined),
          created_at: (msg.created_at as string | undefined) || '',
          direction: (msg.direction === 'outgoing' ? 'outbound' : 'inbound') as 'inbound' | 'outbound',
          status: (msg.status as Message['status']) || 'read',
          wa_message_id: msg.wa_message_id as string | undefined,
          media_url: (() => {
            if (msg.media_url) return msg.media_url as string;
            const raw = msg.raw_data as any;
            const base64 = raw?.message?.base64 || raw?.base64;
            if (base64) {
              const mimeType = raw?.message?.imageMessage?.mimetype 
                || raw?.message?.videoMessage?.mimetype 
                || raw?.message?.audioMessage?.mimetype 
                || raw?.message?.documentMessage?.mimetype 
                || 'image/jpeg';
              return `data:${mimeType};base64,${base64}`;
            }
            return undefined;
          })(),
          message_type: msg.message_type as string | undefined
        })) as Message[]
        
        const viewport = messagesEndRef.current?.closest('[data-radix-scroll-area-viewport]') as HTMLDivElement | null;
        if (pageNum > 1 && viewport) {
          previousScrollHeightRef.current = viewport.scrollHeight;
          isFetchingOlderRef.current = true;
          scrollViewportRef.current = viewport;
        }

        setMessages(prev => {
          if (pageNum === 1) {
            const pendingLocalMessages = prev.filter(m => String(m.id).startsWith('local-'));
            return [...formatted.reverse(), ...pendingLocalMessages.filter(local => 
              !formatted.some(f => f.id === local.id)
            )];
          } else {
            const newFormatted = formatted.reverse().filter(newMsg => !prev.some(oldMsg => oldMsg.id === newMsg.id));
            return [...newFormatted, ...prev];
          }
        })
      } else {
        if (pageNum === 1) setMessages([])
        setHasMoreMessages(false)
      }
    } catch (error) {
      console.error('Error fetching messages:', error)
    } finally {
      if (showLoader && pageNum === 1) setIsLoadingMessages(false)
    }
  }, [])

  const fetchActiveConversations = useCallback(async (pageNum = 1, query = debouncedSearchQuery, showLoader = true) => {
    try {
      if (showLoader && pageNum === 1) {
        setIsLoadingChats(true)
      } else if (pageNum > 1) {
        setIsFetchingMore(true)
      }
      let response: any = await evolutionApi.getConversations(pageNum, query)
      let rawData = response;
      if (response && !Array.isArray(response) && Array.isArray(response.data)) {
        rawData = response.data;
        if (response.data.length < 20) setHasMore(false);
      }
      if (!rawData || !Array.isArray(rawData)) return

      const formattedChats: Chat[] = rawData.map((chat: Record<string, unknown>) => {
        const contact = chat.contact as Record<string, unknown> | undefined;
        return {
        id: chat.id as string | number,
        user: {
          id: contact?.id as string | number || '',
          name: (contact?.name || contact?.phone || 'Unknown') as string,
          phone: (contact?.phone || '') as string,
          email: '',
          avatar: (contact?.profile_picture || '') as string,
          company: contact?.is_business ? 'Business' : 'WhatsApp Contact',
          location: '',
          last_message: chat.last_message ? {
            id: 0,
            content: chat.last_message as string || '',
            sender: 'agent',
            time: formatMessageTime(chat.last_message_at as string | undefined),
            created_at: chat.last_message_at as string || '',
          } : undefined,
          unread_count: (chat.unread_count as number | undefined) || 0
        },
        status: 'active',
        lastActive: formatLastActive(chat.last_message_at as string | undefined),
        priority: ((chat.unread_count as number) || 0) > 0 ? 'high' : 'low',
        is_bot_active: chat.is_bot_active !== false,
        messages: []
      };
      })

      setChats(prev => {
        if (pageNum === 1) return formattedChats;
        const newChats = [...prev];
        formattedChats.forEach(chat => {
          if (!newChats.some(c => c.id === chat.id)) {
            newChats.push(chat);
          }
        });
        return newChats;
      })
    } catch (error) {
      console.error('Error fetching conversations:', error)
    } finally {
      if (showLoader) setIsLoadingChats(false)
      setIsFetchingMore(false)
    }
  }, [debouncedSearchQuery, fetchChatMessages])

  // Initial load
  useEffect(() => {
    setPage(1);
    setHasMore(true);
    fetchActiveConversations(1, debouncedSearchQuery)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearchQuery, fetchActiveConversations])

  // Poll conversations every 5 seconds (no loader)
  useEffect(() => {
    const pollInterval = setInterval(() => {
      fetchActiveConversations(1, debouncedSearchQuery, false)
    }, 5000)

    return () => clearInterval(pollInterval)
  }, [fetchActiveConversations])

  // Poll active chat messages every 3 seconds (no loader)
  useEffect(() => {
    if (!activeChat) return;

    const messagesPollInterval = setInterval(() => {
      fetchChatMessages(activeChat.id, 1, false)
    }, 3000)

    return () => clearInterval(messagesPollInterval)
  }, [activeChat, fetchChatMessages])

  useEffect(() => {
    if (messagesEndRef.current) {
      if (isInitialScrollRef.current) {
        messagesEndRef.current.scrollIntoView({ behavior: 'instant', block: 'nearest' })
        isInitialScrollRef.current = false
      } else {
        messagesEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
      }
    }
  }, [messages[messages.length - 1]?.id])

  const handleSend = async () => {
    if ((!message.trim() && !selectedFile) || !activeChat || isSending) return

    const currentText = message.trim()
    const fileToSend = selectedFile

    try {
      setIsSending(true)

      // Optimistic UI update
      const tempId = 'local-' + Date.now()
      
      let tempMediaUrl = undefined;
      let tempMessageType = 'text';
      if (fileToSend) {
        tempMediaUrl = URL.createObjectURL(fileToSend);
        if (fileToSend.type.startsWith('image/')) tempMessageType = 'image';
        else if (fileToSend.type.startsWith('video/')) tempMessageType = 'video';
        else if (fileToSend.type.startsWith('audio/')) tempMessageType = 'audio';
        else tempMessageType = 'document';
      }

      const optimisticMsg: Message = {
        id: tempId,
        content: currentText,
        sender: 'agent',
        time: formatMessageTime(new Date()),
        created_at: new Date().toISOString(),
        direction: 'outbound',
        status: 'pending',
        media_url: tempMediaUrl,
        message_type: tempMessageType
      }

      setMessages(prev => [...prev, optimisticMsg])
      
      setMessage('')
      setSelectedFile(null)

      const res = await evolutionApi.sendMessage(activeChat.id, currentText, fileToSend)

      if (res.status === 'success' || res.data) {
        const actualMessage = res.data || res;
        setMessages(prev => prev.map(msg => 
          msg.id === tempId ? { 
            ...msg, 
            id: actualMessage.id,
            status: actualMessage.status || 'sent',
            wa_message_id: actualMessage.wa_message_id
          } : msg
        ));
        setActiveChat(prev => prev ? { ...prev, is_bot_active: false } : null);
        setChats(prev => prev.map(c => c.id === activeChat.id ? { ...c, is_bot_active: false } : c));
      } else {
        throw new Error(res.message || 'Failed to send message')
      }

    } catch (error) {
      console.error('Send error:', error)
      toast.error('Failed to send message')
      setMessages(prev => prev.map(m =>
        m.status === 'pending' && m.direction === 'outbound' ? { ...m, status: 'failed' } : m
      ))
    } finally {
      setIsSending(false)
    }
  }

  const handleDeleteConversation = async () => {
    if (!activeChat) return
    
    const confirmDelete = window.confirm("Are you sure you want to delete this conversation? This action cannot be undone.")
    if (!confirmDelete) return

    try {
      setIsDeleting(true)
      await evolutionApi.deleteConversation(Number(activeChat.id))
      toast.success('Conversation deleted successfully')
      setActiveChat(null)
      fetchActiveConversations()
    } catch (error) {
      console.error('Error deleting conversation:', error)
      toast.error('Failed to delete conversation')
    } finally {
      setIsDeleting(false)
    }
  }



  const groupMessagesByDate = (messages: Message[]) => {
    const groups: { [key: string]: Message[] } = {}
    messages.forEach(m => {
      let d = 'Today'
      try {
        if (m.created_at) {
          const parsed = new Date(m.created_at)
          if (!isNaN(parsed.getTime())) {
            d = format(parsed, 'MMMM d, yyyy')
          }
        }
      } catch (err) {
        console.error('Date parsing error:', err, m)
      }
      if (!groups[d]) groups[d] = []
      groups[d].push(m)
    })
    return Object.entries(groups)
  }

  return (
    <RoleGuard allowedFeatures={['live_chat']}>
      <div className="h-full w-full flex flex-col flex-1 min-h-0 overflow-hidden p-2 sm:p-3 lg:p-4">
        <div className="h-full w-full flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden bg-card rounded-[var(--r-sm)] border border-border shadow-sm">

        {/* ── Sidebar: Conversations ─────────────────────────────────────── */}
        <div className={cn(
 "w-full lg:w-[320px] flex flex-col shrink-0 overflow-hidden transition-all duration-300 border-r border-border bg-card",
          activeChat ? "hidden lg:flex" : "flex"
        )}>
          <div className="p-4 border-b border-border shrink-0 flex flex-col gap-4 bg-card z-10">
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
                Conversations
                <Badge className="bg-muted text-foreground border-border pointer-events-none">
                  {unreadMessages || chats.length}
                </Badge>
              </h1>
              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-[var(--r-md)] hover:bg-muted">
                <MoreVertical className="h-4 w-4 text-text-secondary" />
              </Button>
            </div>
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-tertiary group-focus-within:text-foreground transition-colors" />
              <Input
                placeholder="Find customer..."
                className="pl-9 h-9 bg-muted border-border hover:border-[var(--crm-border-hover)] focus:bg-card focus:border-brand transition-all rounded-[var(--r-md)]"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <ScrollArea 
            className="flex-1 [&>div>div]:!block bg-card"
            onScrollCapture={(e) => {
              const target = e.target as HTMLDivElement;
              if (target.scrollHeight - target.scrollTop <= target.clientHeight + 50) {
                if (hasMore && !isFetchingMore && !isLoadingChats) {
                  const nextPage = page + 1;
                  setPage(nextPage);
                  fetchActiveConversations(nextPage, debouncedSearchQuery);
                }
              }
            }}
          >
              <div className="flex flex-col overflow-hidden">
                {isLoadingChats ? (
                  Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 animate-pulse">
                      <div className="h-10 w-10 rounded-full bg-muted" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3 w-2/5 bg-muted rounded" />
                        <div className="h-2 w-3/4 bg-secondary rounded" />
                      </div>
                    </div>
                  ))
                ) : chats.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center px-4">
                    <div className="h-12 w-12 rounded-2xl bg-muted flex items-center justify-center mb-4">
                      <MessageSquare className="h-6 w-6 text-text-tertiary" />
                    </div>
                    <p className="text-sm font-medium text-text-secondary">No active chats found</p>
                  </div>
                ) : (
                  chats.map((chat) => (
                    <Button variant="ghost"
                      key={chat.id}
                      onClick={() => {
                        setActiveChat(chat)
                        setMessagesPage(1)
                        setHasMoreMessages(true)
                        fetchChatMessages(chat.id, 1)
                      }}
                      className={cn(
 "flex items-center gap-3 p-4 border-b border-border transition-all duration-200 group relative min-w-0 overflow-hidden h-auto w-full rounded-none justify-start",
                        activeChat?.id === chat.id
                          ? "bg-muted"
                          : "hover:bg-muted active:scale-[0.98]"
                      )}
                    >
                      <div className="relative shrink-0">
                        <div 
                          className="h-10 w-10 rounded-full flex items-center justify-center text-white font-bold font-heading text-xs shadow-xs"
                          style={{ backgroundColor: getAgentColor(chat.id).bg }}
                        >
                          {chat.user.name.substring(0, 2).toUpperCase()}
                        </div>
                        {chat.priority === 'high' && (
                          <div className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full bg-destructive border-2 border-white " />
                        )}
                      </div>

                      <div className="flex-1 min-w-0 text-left overflow-hidden">
                        <div className="flex items-center gap-2 overflow-hidden">
                          <p className={cn(
 "text-sm font-semibold font-heading truncate flex-1 min-w-0",
                            activeChat?.id === chat.id ? "text-brand" : "text-foreground "
                          )}>
                            {chat.user.name}
                          </p>
                          <span className="text-xs font-normal text-text-tertiary whitespace-nowrap shrink-0">
                            {chat.lastActive}
                          </span>
                        </div>
                        <p className="text-xs text-text-secondary line-clamp-1 mt-0.5 font-normal leading-relaxed break-all">
                          {(() : string => {
                            const content = chat.user.last_message?.content;
                            if (!content) return 'Started a conversation';
                            if (typeof content === 'string') {
                              if (content.startsWith('{')) {
                                try {
                                  const parsed = JSON.parse(content) as Record<string, unknown>;
                                  return (parsed.text as Record<string, string>)?.body || 
                                         ((parsed.interactive as Record<string, unknown>)?.body as Record<string, string>)?.text || 
                                         (typeof parsed.message === 'string' ? parsed.message : undefined) || 
                                         (typeof parsed.body === 'string' ? parsed.body : undefined) || 
                                         content;
                                } catch { return content; }
                              }
                              return content;
                            }
                            if (typeof content === 'object' && content !== null) {
                              const obj = content as Record<string, unknown>;
                              return (obj.text as Record<string, string>)?.body || 
                                     ((obj.interactive as Record<string, unknown>)?.body as Record<string, string>)?.text || 
                                     (typeof obj.message === 'string' ? obj.message : undefined) || 
                                     (typeof obj.body === 'string' ? obj.body : undefined) || 
 '[Complex Message]';
                            }
                            return String(content);
                          })()}
                        </p>
                      </div>

                      {(chat.user.unread_count ?? 0) > 0 && (
                        <div className="h-5 min-w-[20px] px-1.5 flex items-center justify-center rounded-full bg-primary text-xs font-bold text-white shadow-sm shrink-0">
                          {chat.user.unread_count ?? 0}
                        </div>
                      )}

                      {activeChat?.id === chat.id && (
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 h-8 w-1 bg-brand rounded-r-full" />
                      )}
                    </Button>
                  ))
                )}
              </div>
            </ScrollArea>
          </div>

        {/* ── Main Chat Area ───────────────────────────────────────────── */}
        <div className={cn(
 "flex-1 flex flex-col min-w-0 bg-card overflow-hidden transition-all duration-300",
          !activeChat ? "hidden lg:flex" : "flex"
        )}>
          {activeChat ? (
            <>
              {/* Header */}
              <div className="shrink-0 border-b border-border bg-card">
                <div className="px-4 py-3 sm:px-4 sm:py-3 flex items-center justify-between">
                  <div className="flex items-center gap-3 sm:gap-3">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setActiveChat(null)}
                        className="h-9 w-9 -ml-1 lg:hidden rounded-full bg-muted hover:bg-secondary transition-colors"
                      >
                      <ChevronLeft className="h-5 w-5" />
                    </Button>
                    <div className="relative">
                      <Avatar className="h-10 w-10 shadow-sm ring-1 ring-border">
                        <AvatarImage src={activeChat.user.avatar} />
                        <AvatarFallback className="font-bold text-xs">{activeChat.user.name.substring(0, 2)}</AvatarFallback>
                      </Avatar>
                      <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-success border-2 border-white shadow-sm" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h2 className="font-bold text-foreground flex items-center gap-2 truncate">
                        <span className="truncate">{activeChat.user.name}</span>
                        {activeChat.priority === 'high' && <Badge className="bg-destructive-bg text-destructive border-destructive-border text-xs font-bold px-1.5 py-0 shrink-0">URGENT</Badge>}
                        {activeChat.is_bot_active === false ? (
                          <Badge className="bg-warning-bg text-warning border-warning-border text-xs font-semibold px-1.5 py-0 shrink-0">
                            Normal Mode (Bot Paused)
                          </Badge>
                        ) : (
                          <Badge className="bg-info-bg text-info border-info-border text-xs font-semibold px-1.5 py-0 shrink-0">
                            Bot Active
                          </Badge>
                        )}
                      </h2>
                      <p className="text-xs text-text-secondary font-medium flex items-center gap-1.5 mt-0.5 truncate">
                        <span className="flex items-center gap-1"><Zap className="h-3 w-3 text-warning fill-warning" /> <span className="hidden sm:inline">{activeChat.user.company}</span></span>
                        <span className="text-text-tertiary hidden sm:inline">·</span>
                        <span>Active now</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 sm:gap-2">
                    <div className="hidden sm:flex items-center gap-2">
                      <Button variant="outline" size="icon" className="h-9 w-9 rounded-[var(--r-md)] border-border hover:bg-muted">
                        <Phone className="h-4 w-4 text-text-secondary" />
                      </Button>
                      <Button 
                        variant="outline" 
                        size="icon" 
                        onClick={handleDeleteConversation}
                        disabled={isDeleting}
                        className="h-9 w-9 rounded-[var(--r-md)] border-border hover:bg-destructive-bg hover:border-destructive-border hover:text-destructive group transition-colors"
                        title="Delete Conversation"
                      >
                        {isDeleting ? (
                          <Loader2 className="h-4 w-4 animate-spin text-destructive" />
                        ) : (
                          <Trash2 className="h-4 w-4 text-text-secondary group-hover:text-destructive" />
                        )}
                      </Button>
                      <Button variant="outline" size="icon" onClick={() => setAiControlsOpen(true)} title="WhatsApp AI controls"
                        className="h-9 w-9 rounded-[var(--r-md)] border-border hover:bg-muted">
                        <SlidersHorizontal className="h-4 w-4 text-text-secondary" />
                      </Button>
                      <Separator orientation="vertical" className="h-6 mx-1 bg-[var(--crm-border)]" />
                    </div>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setShowUserDetails(!showUserDetails)}
                      className={cn(
 "h-9 w-9 rounded-[var(--r-md)] transition-all",
                        showUserDetails ? "bg-brand-soft border-[var(--crm-accent-border)] text-brand" : "border-border hover:bg-muted"
                      )}
                    >
                      <Info className="h-4 w-4 text-text-secondary" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Messages & Sidebar Wrapper */}
              <div className="flex-1 flex flex-row min-h-0 overflow-hidden relative">
                <div className="flex-1 flex flex-col min-w-0">
                  <ScrollArea 
                    className="flex-1 px-5 py-6"
                    onScrollCapture={(e) => {
                      const target = e.target as HTMLDivElement;
                      if (target.scrollTop <= 50 && hasMoreMessages && !isFetchingOlderRef.current) {
                        isFetchingOlderRef.current = true;
                        const nextPage = messagesPage + 1;
                        setMessagesPage(nextPage);
                        if (activeChat) {
                          fetchChatMessages(activeChat.id, nextPage);
                        }
                      }
                    }}
                  >
                    {isLoadingMessages ? (
                      <div className="flex flex-col items-center justify-center h-full gap-4 text-text-tertiary">
                        <Loader2 className="h-8 w-8 animate-spin" />
                        <p className="text-sm font-medium">Securing connection...</p>
                      </div>
                    ) : messages.length === 0 ? (
                      <div className="flex flex-col items-center justify-center h-full text-center space-y-4 max-w-xs mx-auto">
                        <div className="p-4 rounded-2xl bg-brand-soft text-brand animate-bounce">
                          <Sparkles className="h-8 w-8" />
                        </div>
                        <h3 className="font-bold text-foreground ">Start the conversation</h3>
                        <p className="text-xs text-text-secondary">Send a friendly greeting to {activeChat.user.name} to get things moving.</p>
                      </div>
                    ) : (
                      <div className="min-h-full flex flex-col justify-end space-y-6">
                        {hasMoreMessages && (
                          <div className="flex justify-center py-4">
                            <Loader2 className="h-5 w-5 animate-spin text-text-secondary" />
                          </div>
                        )}

                        {groupMessagesByDate(messages).map(([date, dateMessages]) => (
                          <div key={date} className="space-y-6">
                            <div className="relative flex justify-center">
                              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                                <div className="w-full border-t border-border" />
                              </div>
                              <span className="relative px-3 py-1 bg-card text-xs font-bold text-text-secondary uppercase tracking-widest leading-none rounded-[var(--r-full)] border border-border">
                                {date}
                              </span>
                            </div>

                            {dateMessages.map((msg) => {
                              const isAgent = msg.sender === 'agent'
                              return (
                                <div key={msg.id} className={cn("flex w-full group animate-in fade-in slide-in-from-bottom-2 duration-300", isAgent ? "justify-end" : "justify-start")}>
                                  <div className={cn("max-w-[75%] flex flex-col", isAgent ? "items-end" : "items-start")}>
                                    <div className={cn(
 "px-4 py-2.5 rounded-[var(--r-lg)] relative group/msg",
                                      isAgent
                                          ? "bg-brand-soft text-foreground border border-[var(--crm-accent-border)] rounded-tr-none shadow-sm"
                                        : "bg-card text-foreground rounded-tl-none border border-border shadow-sm"
                                    )}>
                                      <div className="text-sm leading-relaxed whitespace-pre-wrap break-words overflow-wrap-anywhere [word-break:break-word] min-w-[50px]">
                                        {msg.media_url && (
                                          <div className="mb-2">
                                            {msg.message_type === 'video' ? (
                                              <video src={msg.media_url} controls className="max-w-[240px] sm:max-w-xs rounded-md shadow-sm" />
                                            ) : msg.message_type === 'audio' ? (
                                              <audio src={msg.media_url} controls className="w-full max-w-[240px]" />
                                            ) : msg.message_type === 'document' ? (
                                              <a href={msg.media_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-3 bg-card rounded-md hover:bg-card transition-colors">
                                                <Paperclip className="h-5 w-5" />
                                                <span className="font-medium underline text-sm">Download Document</span>
                                              </a>
                                            ) : (
                                              <img src={msg.media_url} alt="Media message" className="max-w-[240px] sm:max-w-xs rounded-md shadow-sm object-cover" loading="lazy" />
                                            )}
                                          </div>
                                        )}
                                        {(() => {
                                          const raw = msg.content;
                                          
                                          const extractSafeString = (val: unknown): string => {
                                            if (!val) return '';
                                            if (typeof val === 'string') return val;
                                            if (typeof val === 'object' && val !== null) {
                                              const obj = val as Record<string, unknown>;
                                              if (obj.body && typeof obj.body === 'string') return obj.body;
                                              if (obj.text && typeof obj.text === 'string') return obj.text;
                                              if (obj.text && typeof obj.text === 'object') {
                                                const txtObj = obj.text as Record<string, unknown>;
                                                if (typeof txtObj.body === 'string') return txtObj.body;
                                              }
                                              const interactive = obj.interactive as Record<string, unknown> | undefined;
                                              if (interactive?.body) {
                                                const bodyObj = interactive.body as Record<string, unknown>;
                                                if (typeof bodyObj.text === 'string') return bodyObj.text;
                                              }
                                              if (obj.type === 'button' && obj.button) {
                                                const btnObj = obj.button as Record<string, unknown>;
                                                if (typeof btnObj.text === 'string') return btnObj.text;
                                              }
                                              if (typeof obj.message === 'string') return obj.message;
                                              return ''; 
                                            }
                                            return String(val);
                                          };

                                          const fromRaw = extractSafeString(raw);
                                          if (fromRaw && !fromRaw.startsWith('{')) return fromRaw;

                                          if (typeof raw === 'string' && raw.trim().startsWith('{')) {
                                            try {
                                              const parsed = JSON.parse(raw);
                                              const fromParsed = extractSafeString(parsed);
                                              if (fromParsed) return fromParsed;
                                            } catch {
                                              // fallback to raw
                                            }
                                          }

                                          if (msg.metadata) {
                                            let metaObj = msg.metadata;
                                            if (typeof metaObj === 'string') {
                                              try {
                                                metaObj = JSON.parse(metaObj);
                                              } catch {}
                                            }
                                            const fromMeta = extractSafeString(metaObj);
                                            if (fromMeta && !fromMeta.startsWith('{')) return fromMeta;
                                            const metaObjRec = metaObj as Record<string, unknown>;
                                            if (metaObjRec.type === 'template') {
                                              const templateObj = metaObjRec.template as Record<string, unknown> | undefined;
                                              if (typeof templateObj?.name === 'string') {
                                                return `Template: ${templateObj.name}`;
                                              }
                                            }
                                          }

                                          return typeof raw === 'string' ? raw : '';
                                        })()}
                                      </div>

                                      {/* Interactive & Fallback Buttons Rendering */}
                                      {(() => {
                                        const buttons: string[] = [];

                                        const meta = msg.metadata as Record<string, unknown> | undefined;
                                        if (meta?.interactive) {
                                          const interactive = meta.interactive as Record<string, unknown>;
                                          if (interactive.action) {
                                            const action = interactive.action as Record<string, unknown>;
                                            if (Array.isArray(action.buttons)) {
                                              action.buttons.forEach((b: unknown) => {
                                                const btn = b as Record<string, unknown>;
                                                const reply = btn.reply as Record<string, unknown> | undefined;
                                                if (reply?.title && typeof reply.title === 'string') buttons.push(reply.title);
                                              });
                                            }
                                          }
                                        }

                                        const contentStr = typeof msg.content === 'string' ? msg.content : '';
                                        if (buttons.length === 0 && contentStr.includes('Quick Reply:')) {
                                          contentStr.split('\n').forEach(line => {
                                            if (line.trim().startsWith('Quick Reply:')) {
                                              buttons.push(line.replace('Quick Reply:', '').trim());
                                            }
                                          });
                                        }

                                        if (buttons.length > 0) {
                                          return (
                                            <div className={cn(
 "mt-3 flex flex-wrap gap-2 pt-3",
                                              isAgent ? "border-t border-[var(--crm-accent-border)]" : "border-t border-border"
                                            )}>
                                              {buttons.map((label, i) => (
                                                <Button variant="ghost"
                                                  key={i}
                                                  className="px-3 py-1.5 rounded-[var(--r-lg)] bg-primary text-white hover:opacity-90 active:scale-95 transition-all text-xs font-bold uppercase tracking-wider shadow-sm h-auto w-auto"
                                                >
                                                  {typeof label === 'string' ? label : 'Action'}
                                                </Button>
                                              ))}
                                            </div>
                                          );
                                        }

                                        const interactiveObj = meta?.interactive as Record<string, unknown> | undefined;
                                        if (interactiveObj?.type === 'cta_url') {
                                          const action = interactiveObj.action as Record<string, unknown> | undefined;
                                          const parameters = action?.parameters as Record<string, unknown> | undefined;
                                          const url = parameters?.url as string | undefined;
                                          const text = parameters?.display_text as string | undefined;
                                          return (
                                            <div className={cn(
 "mt-3 pt-3",
                                              isAgent ? "border-t border-[var(--crm-accent-border)]" : "border-t border-border"
                                            )}>
                                              <a
                                                href={typeof url === 'string' ? url : '#'}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-[var(--r-lg)] bg-primary text-white hover:opacity-90 active:scale-95 transition-all font-bold text-xs shadow-sm"
                                              >
                                                <ExternalLink className="h-3.5 w-3.5" />
                                                {typeof text === 'string' ? text : 'Visit Link'}
                                              </a>
                                            </div>
                                          );
                                        }

                                        return null;
                                      })()}



                                      <div className={cn(
 "mt-1.5 flex items-center justify-end gap-1.5",
                                        isAgent ? "text-brand" : "text-text-tertiary"
                                      )}>
                                        <span className="text-xs font-bold uppercase tracking-tight">{msg.time}</span>
                                        {isAgent && (
                                          <div className="flex items-center">
                                            {msg.status === 'pending' && (
                                              <Clock className="h-3.5 w-3.5 animate-pulse text-white/60" />
                                            )}
                                            {msg.status === 'failed' && (
                                              <AlertCircle className="h-3.5 w-3.5 text-destructive" />
                                            )}
                                            {(msg.status === 'sent' || msg.status === 'delivered' || msg.status === 'read' || !msg.status) && (
                                              <CheckCheck className={cn("h-4 w-4", msg.status === 'read' ? "text-brand" : "text-text-tertiary")} />
                                            )}
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              )
                            })}
                          </div>
                        ))}
                        <div ref={messagesEndRef} className="h-2 shrink-0" />
                      </div>
                    )}
                  </ScrollArea>

                  {/* Input Area */}
                  <AiDraftBar conversationId={activeChat.id} onSent={() => fetchChatMessages(activeChat.id, 1, false)} />
                  <div className="p-3 lg:p-4 bg-card border-t border-border">
                    {/* Attachment Preview */}
                    {selectedFile && (
                      <div className="mb-2 p-2 bg-muted rounded-lg border border-border flex items-center justify-between">
                        <div className="flex items-center gap-2 truncate">
                          <Paperclip className="h-4 w-4 text-text-secondary shrink-0" />
                          <span className="text-sm font-medium truncate">{selectedFile.name}</span>
                          <span className="text-xs text-text-tertiary shrink-0">({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)</span>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => setSelectedFile(null)} className="h-6 w-6 rounded-full hover:bg-destructive-bg hover:text-destructive">
                          <X className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    )}
                    <div className="relative flex items-end gap-2 p-1.5 bg-card rounded-[24px] border border-border shadow-sm crm-field transition-all duration-300">
                      <div className="flex shrink-0 pb-0.5 pl-1 gap-0.5">
                        <input 
                          type="file" 
                          ref={fileInputRef} 
                          className="hidden" 
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              setSelectedFile(e.target.files[0]);
                            }
                          }}
                          accept="image/*,video/*,audio/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                        />
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => fileInputRef.current?.click()}
                          className="h-10 w-10 rounded-full text-text-secondary hover:text-brand hover:bg-secondary transition-all shrink-0"
                        >
                          <Paperclip className="h-5 w-5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full text-text-secondary hover:text-brand hover:bg-secondary transition-all shrink-0">
                          <Smile className="h-5 w-5" />
                        </Button>
                      </div>
                      <textarea
                        data-bare
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSend();
                          }
                        }}
                        placeholder="Write a message..."
                        className="flex-1 bg-transparent border-none resize-none py-3 px-1 text-[14.5px] text-foreground placeholder:text-text-tertiary min-h-[44px] max-h-32 overflow-y-auto w-full no-scrollbar leading-relaxed"
                        value={message}
                        onChange={(e) => {
                          setMessage(e.target.value);
                          e.target.style.height = 'auto';
                          e.target.style.height = `${Math.min(e.target.scrollHeight, 128)}px`;
                        }}
                        rows={1}
                      />
                      <div className="flex shrink-0 pb-0.5 pr-0.5 gap-1">
                        <Button
                          onClick={handleSend}
                          disabled={(!message.trim() && !selectedFile) || isSending}
                          className="h-10 w-10 p-0 crm-gradient-brand hover:brightness-105 rounded-full shadow-sm transition-all active:scale-95 disabled:opacity-50 disabled:shadow-none flex items-center justify-center shrink-0"
                        >
                          {isSending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-4 w-4 ml-0.5" />}
                        </Button>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 mt-2 px-2 overflow-x-auto no-scrollbar pb-1">
                      {['Pricing Plan', 'API Help', 'Product Demo', 'Refund Policy'].map((tag) => (
                        <Button variant="ghost"
                          key={tag}
                          onClick={() => handleSend()}
                          className="text-xs font-bold text-text-secondary uppercase tracking-wider h-6 px-2.5 rounded-[var(--r-md)] border border-border hover:border-[var(--crm-border-hover)] hover:bg-muted transition-colors whitespace-nowrap w-auto"
                        >
                          {tag}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* User Detailed Sidebar */}
                {showUserDetails && (
                  <div className="absolute lg:relative right-0 top-0 h-full w-full lg:w-[280px] z-20 shrink-0 border-l border-border bg-card lg:bg-muted p-4 flex flex-col gap-4 overflow-y-auto animate-in slide-in-from-right-4 duration-300">
                    <div className="lg:hidden flex items-center justify-between pb-2 border-b border-border">
                      <h3 className="font-bold text-[14px] text-foreground">Contact Details</h3>
                      <Button variant="ghost" size="icon" onClick={() => setShowUserDetails(false)} className="h-8 w-8 rounded-full bg-secondary">
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="text-center">
                      <h3 className="font-bold text-[15px] text-foreground mt-2">{activeChat.user.name}</h3>
                      <p className="text-xs text-text-secondary font-medium">{activeChat.user.company}</p>
                    </div>

                    <div className="space-y-3">
                      <div className="space-y-0.5">
                        <Label className="text-xs uppercase tracking-widest text-text-tertiary">Phone Number</Label>
                        <p className="text-[13px] font-medium text-foreground">{activeChat.user.phone || 'N/A'}</p>
                      </div>
                      <div className="space-y-0.5">
                        <Label className="text-xs uppercase tracking-widest text-text-tertiary">Email Address</Label>
                        <p className="text-[13px] font-medium text-foreground truncate">{activeChat.user.email || 'N/A'}</p>
                      </div>
                      <div className="space-y-0.5">
                        <Label className="text-xs uppercase tracking-widest text-text-tertiary">Location</Label>
                        <p className="text-[13px] font-medium text-foreground">{activeChat.user.location || 'Unknown'}</p>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs uppercase tracking-widest text-text-tertiary">Status</Label>
                        <div className="flex flex-wrap gap-1.5">
                          <Badge className="bg-success-bg text-success border-success-border flex items-center gap-1 text-xs px-1.5 py-0"><ShieldCheck className="h-2.5 w-2.5" /> VERIFIED</Badge>
                          <Badge className="bg-brand-soft text-primary border-brand-soft text-xs px-1.5 py-0">PREMIUM</Badge>
                        </div>
                      </div>
                    </div>

                    <Separator className="bg-[var(--crm-border)]" />

                    <div className="space-y-2">
                      <h4 className="text-xs font-bold text-text-secondary uppercase tracking-wider">Common Tags</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {['New Lead', 'Enterprise', 'Support', 'Urgent'].map(t => (
                          <span key={t} className="text-xs font-semibold bg-card border border-border text-text-secondary px-2 py-0.5 rounded-[var(--r-md)]">{t}</span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-auto pt-2 flex flex-col gap-2">
                      <Button 
                        variant="outline" 
                        onClick={async () => {
                          try {
                            const res = await evolutionApi.toggleBot(Number(activeChat.id));
                            const newStatus = res.is_bot_active;
                            setActiveChat(prev => prev ? { ...prev, is_bot_active: newStatus } : null);
                            setChats(prev => prev.map(c => c.id === activeChat.id ? { ...c, is_bot_active: newStatus } : c));
                            toast.success(res.message);
                          } catch {
                            toast.error("Failed to toggle bot status.");
                          }
                        }}
                        className={cn(
 "w-full h-8 rounded-[var(--r-md)] text-xs font-semibold border transition-colors flex items-center justify-center gap-1.5",
                          activeChat.is_bot_active !== false 
                            ? "border-warning-border text-warning hover:bg-warning-bg " 
                            : "border-success-border text-success hover:bg-success-bg "
                        )}
                      >
                        {activeChat.is_bot_active !== false ? (
                          <>
                            <BotOff className="h-3.5 w-3.5" />
                            <span>Pause Bot (Enable Normal Mode)</span>
                          </>
                        ) : (
                          <>
                            <Bot className="h-3.5 w-3.5" />
                            <span>Resume Chatbot</span>
                          </>
                        )}
                      </Button>
                      <Button 
                        variant="outline" 
                        onClick={async () => {
                          try {
                            await evolutionApi.clearSession(Number(activeChat.id));
                            toast.success("Chatbot session & repetition history reset!");
                          } catch {
                            toast.error("Failed to clear session.");
                          }
                        }}
                        className="w-full h-8 rounded-[var(--r-md)] text-xs font-semibold border-border hover:bg-card text-text-secondary hover:text-foreground"
                      >
                        Reset Bot Session & Repetitions
                      </Button>
                      <Button variant="outline" className="w-full h-8 rounded-[var(--r-md)] text-xs font-semibold border-border hover:bg-card">Block Customer</Button>
                      <Button className="w-full h-8 rounded-[var(--r-md)] text-xs font-semibold bg-primary hover:opacity-90 text-white">Mark as Resolved</Button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="h-full flex items-center justify-center text-center p-12 bg-card">
              <div className="max-w-md space-y-6">
                <div className="h-20 w-20 mx-auto rounded-[var(--r-lg)] bg-muted border border-[var(--crm-border-hover)] flex items-center justify-center">
                  <MessageSquare className="h-8 w-8 text-text-tertiary" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-foreground">Select a conversation</h2>
                  <p className="text-sm text-text-secondary mt-2">Choose a customer from the left sidebar to start messaging and providing world-class support.</p>
                </div>
              </div>
            </div>
          )}
        </div>
        </div>
      </div>
      <AiControlsDialog open={aiControlsOpen} onOpenChange={setAiControlsOpen} />
    </RoleGuard>
  )
}
