'use client';

import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Send, User, Search, Loader2, Phone, Calendar, Check, CheckCheck, MessageSquare, RefreshCw, Trash2, ArrowLeft, Image, Video, FileText, Music, Paperclip, Smile, Download, AlertCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { WHATSAPP_BASE_URL } from '@/lib/api';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

interface Message {
  id: number;
  phone: string;
  sender_name: string | null;
  message: string;
  direction: 'incoming' | 'outgoing';
  status: string;
  created_at: string;
  media_url?: string | null;
  media_type?: string | null;
}

interface Conversation {
  phone: string;
  name: string | null;
  last_message: string;
  last_message_at: string;
}

interface WhatsAppBotChatProps {
  userId: string;
}

export function WhatsAppBotChat({ userId }: WhatsAppBotChatProps) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedContact, setSelectedContact] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [attachedMediaUrl, setAttachedMediaUrl] = useState('');
  const [attachedMediaType, setAttachedMediaType] = useState<'image' | 'video' | 'audio' | 'document'>('image');
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    fetchConversations();
    const interval = setInterval(() => {
      if (document.hasFocus()) fetchConversations();
    }, 10000); 
    return () => clearInterval(interval);
  }, [userId]);

  useEffect(() => {
    if (selectedContact) {
      fetchMessages(selectedContact);
      if (pollingRef.current) clearInterval(pollingRef.current);
      pollingRef.current = setInterval(() => {
        if (document.hasFocus()) fetchMessages(selectedContact, true);
      }, 3000);
    }
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, [userId, selectedContact]);

  // Auto-scroll disabled per user request to maintain manual scroll position
  // useEffect(() => {
  //   scrollToBottom();
  // }, [messages]);

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const fetchConversations = async () => {
    try {
      const res = await axios.get(`${WHATSAPP_BASE_URL}/chat/conversations/${userId}`);
      setConversations(res.data || []);
    } catch (err) {
      console.error('Failed to fetch conversations', err);
    }
  };

  const fetchMessages = async (phone: string, isPolling = false) => {
    if (!isPolling) setMessagesLoading(true);
    try {
      const res = await axios.get(`${WHATSAPP_BASE_URL}/chat/history/${userId}/${phone}`);
      setMessages(res.data || []);
    } catch (err) {
      console.error('Failed to fetch history', err);
    } finally {
      if (!isPolling) setMessagesLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!newMessage.trim() && !attachedMediaUrl) || !selectedContact) return;

    const messageText = newMessage || (attachedMediaUrl ? `[Media: ${attachedMediaType}]` : '');
    const mediaUrl = attachedMediaUrl || undefined;
    const mediaType = attachedMediaUrl ? attachedMediaType : undefined;

    setNewMessage('');
    setAttachedMediaUrl('');

    try {
      await axios.post(`${WHATSAPP_BASE_URL}/messages/send-message`, {
        userId,
        phone: selectedContact,
        message: messageText,
        mediaUrl,
        mediaType
      }, {
        headers: {
          Authorization: `Bearer ${process.env.NEXT_PUBLIC_WHATSAPP_SECRET}`
        }
      });
      fetchMessages(selectedContact, true); // Refresh messages
    } catch (err) {
      toast.error('Failed to send message');
      setNewMessage(messageText); // Restore if failed
      if (mediaUrl) setAttachedMediaUrl(mediaUrl);
    }
  };

  const handleDeleteChat = async (e: React.MouseEvent, phone: string) => {
    e.stopPropagation();
    if (confirm(`Delete entire conversation history for +${phone}? This cannot be undone.`)) {
      try {
        await axios.delete(`${WHATSAPP_BASE_URL}/chat/history/${userId}/${phone}`);
        toast.success('Conversation deleted');
        fetchConversations();
        if (selectedContact === phone) {
          setSelectedContact(null);
          setMessages([]);
        }
      } catch (err) {
        toast.error('Failed to delete conversation');
      }
    }
  };

  const filteredConversations = conversations.filter(c => 
    c.phone.includes(searchQuery) || (c.name && c.name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const renderMessageBubbleContent = (msg: Message, isOutgoing: boolean) => {
    // 1. Direct Media Previews (when we have media_url)
    if (msg.media_url) {
      const hasCaption = msg.message && !msg.message.startsWith('[Media:');
      const cleanCaption = hasCaption ? msg.message.replace(/^\[Media:[^\]]+\]\s*/, '') : '';

      return (
        <div className="space-y-2 max-w-[280px] sm:max-w-[320px]">
          {/* Render based on media type */}
          {msg.media_type === 'image' && (
            <div className="rounded-xl overflow-hidden bg-muted border border-border">
              <img 
                src={msg.media_url} 
                alt="Sent attachment" 
                className="w-full h-auto max-h-[200px] object-cover cursor-pointer hover:opacity-95 transition-opacity" 
                onClick={() => window.open(msg.media_url || '', '_blank')}
              />
            </div>
          )}

          {msg.media_type === 'video' && (
            <div className="rounded-xl overflow-hidden bg-muted border border-border">
              <video 
                src={msg.media_url} 
                controls 
                className="w-full max-h-[200px] object-cover rounded-xl"
              />
            </div>
          )}

          {msg.media_type === 'audio' && (
            <div className="rounded-xl p-2 bg-muted border border-border flex items-center gap-2">
              <Music className="h-5 w-5 text-primary shrink-0" />
              <audio src={msg.media_url} controls className="w-[180px] sm:w-[220px] h-8" />
            </div>
          )}

          {(msg.media_type === 'document' || msg.media_type === 'doc') && (
            <a 
              href={msg.media_url} 
              target="_blank" 
              rel="noreferrer"
              className={cn(
 "flex items-center gap-3 p-3 rounded-xl border transition-all text-left",
                isOutgoing 
                  ? "bg-brand-soft hover:bg-brand-hover border-primary text-white" 
                  : "bg-muted hover:bg-muted border-border text-foreground "
              )}
            >
              <div className="p-2 bg-destructive-bg text-destructive rounded-lg shrink-0">
                <FileText className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold truncate">Document Attachment</p>
                <p className="text-[9px] opacity-75 font-semibold uppercase tracking-wider">PDF / DOC / CSV</p>
              </div>
              <Download className="h-4 w-4 shrink-0 opacity-60" />
            </a>
          )}

          {/* Render Caption text if present */}
          {hasCaption && (
            <p className="text-xs sm:text-sm font-medium leading-relaxed px-1">
              {cleanCaption}
            </p>
          )}
        </div>
      );
    }

    // 2. Styled Placeholders for WhatsApp incoming media
    const cleanMsgText = msg.message || '';
    if (cleanMsgText === '[Image]') {
      return (
        <div className="flex items-center gap-2.5 py-1 px-0.5 text-destructive ">
          <Image className="h-4 w-4 shrink-0" />
          <span className="text-xs sm:text-sm font-bold uppercase tracking-wide">📷 Image received</span>
        </div>
      );
    }
    if (cleanMsgText === '[Video]') {
      return (
        <div className="flex items-center gap-2.5 py-1 px-0.5 text-warning ">
          <Video className="h-4 w-4 shrink-0" />
          <span className="text-xs sm:text-sm font-bold uppercase tracking-wide">🎥 Video received</span>
        </div>
      );
    }
    if (cleanMsgText === '[Document]') {
      return (
        <div className="flex items-center gap-2.5 py-1 px-0.5 text-primary ">
          <FileText className="h-4 w-4 shrink-0" />
          <span className="text-xs sm:text-sm font-bold uppercase tracking-wide">📁 Document received</span>
        </div>
      );
    }
    if (cleanMsgText === '[Audio]') {
      return (
        <div className="flex items-center gap-2.5 py-1 px-0.5 text-success ">
          <Music className="h-4 w-4 shrink-0" />
          <span className="text-xs sm:text-sm font-bold uppercase tracking-wide">🎵 Voice note received</span>
        </div>
      );
    }
    if (cleanMsgText === '[Sticker]') {
      return (
        <div className="flex items-center gap-2.5 py-1 px-0.5 text-primary ">
          <Smile className="h-4 w-4 shrink-0" />
          <span className="text-xs sm:text-sm font-bold uppercase tracking-wide">✨ Sticker received</span>
        </div>
      );
    }

    // 3. Fallback: standard Text message bubble
    return <span className="whitespace-pre-wrap">{msg.message}</span>;
  };

  return (
    <div className={cn(
 "flex h-[500px] bg-card overflow-hidden",
 "rounded-none sm:rounded-2xl" 
    )}>
      {/* Sidebar: Contacts */}
      <div className={cn(
 "w-full md:w-80 border-r border-border flex flex-col transition-all",
        selectedContact ? "hidden md:flex" : "flex" // Hide list on mobile if chat open
      )}>
        <div className="p-4 border-b border-border bg-muted ">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-tertiary" />
            <Input 
              placeholder="Search chats..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-card border-border rounded-xl h-10 text-sm"
            />
          </div>
        </div>
        
        <ScrollArea className="flex-1">
          {filteredConversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center px-4">
              <User className="h-10 w-10 text-text-tertiary mb-4" />
              <p className="text-xs font-bold text-text-tertiary uppercase tracking-widest">No Conversations</p>
            </div>
          ) : (
            <div className="divide-y divide-border ">
              {filteredConversations.map((chat) => (
                <div
                  key={chat.phone}
                  onClick={() => setSelectedContact(chat.phone)}
                  className={cn(
 "flex items-center gap-3 p-4 cursor-pointer transition-all hover:bg-muted group relative",
                    selectedContact === chat.phone && "bg-brand-soft dark:bg-brand-soft border-r-2 border-primary"
                  )}
                >
                  <Avatar className="h-12 w-12 border-2 border-white shadow-sm">
                    <AvatarFallback className="bg-brand-soft text-primary font-bold">
                      {chat.name ? chat.name.substring(0, 2).toUpperCase() : <Phone className="h-4 w-4" />}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div>
                        <p className="font-bold text-foreground truncate text-sm">
                          {chat.name || 'Unknown Contact'}
                        </p>
                        <p className="text-[10px] text-text-tertiary font-bold tracking-tighter">
                          +{chat.phone}
                        </p>
                      </div>
                      <span className="text-[10px] text-text-tertiary font-medium">
                        {chat.last_message_at ? format(new Date(chat.last_message_at), 'HH:mm') : ''}
                      </span>
                    </div>
                    <p className="text-xs text-text-secondary truncate font-medium">
                      {chat.last_message}
                    </p>
                  </div>

                  {/* Delete Button (Visible on Hover) */}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-card text-destructive opacity-0 group-hover:opacity-100 transition-opacity shadow-sm border border-border hover:bg-destructive-bg "
                    onClick={(e) => handleDeleteChat(e, chat.phone)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Main: Chat Window */}
      <div className={cn(
 "flex-1 flex flex-col bg-muted transition-all",
        !selectedContact ? "hidden md:flex" : "flex" // Hide chat on mobile if list open
      )}>
        {selectedContact ? (
          <>
            {/* Header */}
            <div className="p-3 sm:p-4 border-b border-border bg-card flex items-center justify-between">
              <div className="flex items-center gap-2 sm:gap-3">
                {/* Back Button for Mobile */}
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="md:hidden h-9 w-9 text-text-secondary hover:bg-muted rounded-xl"
                  onClick={() => setSelectedContact(null)}
                >
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                
                <Avatar className="h-9 w-9 sm:h-10 sm:w-10 ring-2 ">
                  <AvatarFallback className="bg-primary text-white font-bold text-xs sm:text-sm">
                    {selectedContact.substring(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-bold text-foreground text-sm">
                    {conversations.find(c => c.phone === selectedContact)?.name || 'Unknown Contact'}
                  </p>
                  <p className="text-[10px] text-text-secondary font-bold">
                    +{selectedContact}
                  </p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
                    <span className="text-[10px] font-bold text-success uppercase tracking-widest">Active Chat</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="h-9 px-3 rounded-xl border-destructive text-destructive hover:bg-destructive-bg font-bold text-xs"
                  onClick={(e) => {
                    if (selectedContact) handleDeleteChat(e, selectedContact);
                  }}
                >
                  <Trash2 className="mr-1.5 h-3.5 w-3.5" /> Delete
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="h-9 px-3 rounded-xl border-warning text-warning hover:bg-warning-bg font-bold text-xs"
                  onClick={async () => {
                    if (confirm('Force reset this conversation state to START?')) {
                      try {
                        await axios.post(`${WHATSAPP_BASE_URL}/chatbot/sessions/reset`, {
                          user_id: userId,
                          phone: selectedContact
                        });
                        toast.success('Chatbot session reset to START');
                      } catch (err) {
                        toast.error('Failed to reset session');
                      }
                    }
                  }}
                >
                  <RefreshCw className="mr-1.5 h-3.5 w-3.5" /> Reset
                </Button>
              </div>
            </div>

            {/* Messages */}
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                {messagesLoading && messages.length === 0 ? (
                  <div className="flex items-center justify-center py-20">
                    <Loader2 className="h-8 w-8 text-primary animate-spin" />
                  </div>
                ) : messages.map((msg, idx) => {
                  const isOutgoing = msg.direction === 'outgoing';
                  const showDate = idx === 0 || format(new Date(messages[idx-1].created_at), 'yyyy-MM-dd') !== format(new Date(msg.created_at), 'yyyy-MM-dd');

                  return (
                    <React.Fragment key={msg.id}>
                      {showDate && (
                        <div className="flex justify-center my-6">
                          <Badge variant="outline" className="bg-muted border-none text-text-secondary text-[10px] font-bold tracking-widest px-3">
                            {format(new Date(msg.created_at), 'MMMM dd, yyyy')}
                          </Badge>
                        </div>
                      )}
                      <div className={cn(
 "flex flex-col max-w-[80%]",
                        isOutgoing ? "ml-auto items-end" : "mr-auto items-start"
                      )}>
                        <div className={cn(
 "px-4 py-3 rounded-2xl text-sm font-medium shadow-sm",
                          isOutgoing 
                            ? "bg-primary text-white rounded-tr-none shadow-primary/10" 
                            : "bg-card text-foreground rounded-tl-none border border-border "
                        )}>
                          {renderMessageBubbleContent(msg, isOutgoing)}
                        </div>
                        <div className="flex items-center gap-1.5 mt-1.5 px-1">
                          <span className="text-[10px] text-text-tertiary font-bold uppercase tracking-tighter">
                            {format(new Date(msg.created_at), 'HH:mm')}
                          </span>
                          {isOutgoing && (
                            msg.status === 'failed' ? (
                              <AlertCircle className="h-3 w-3 text-destructive" />
                            ) : msg.status === 'pending' ? (
                              <Loader2 className="h-3 w-3 text-text-tertiary animate-spin" />
                            ) : msg.status === 'read' ? (
                              <CheckCheck className="h-3 w-3 text-primary" />
                            ) : msg.status === 'delivered' ? (
                              <CheckCheck className="h-3 w-3 text-text-tertiary" />
                            ) : (
                              <Check className="h-3 w-3 text-text-tertiary" />
                            )
                          )}
                        </div>
                      </div>
                    </React.Fragment>
                  );
                })}
                <div ref={scrollRef} />
              </div>
            </ScrollArea>

            {/* Input */}
            <div className="p-4 bg-card border-t border-border flex flex-col gap-2">
              {/* Media Attachment Preview Bar */}
              {attachedMediaUrl && (
                <div className="flex items-center justify-between p-2 rounded-xl bg-brand-soft border border-brand-soft text-xs text-primary font-bold animate-in slide-in-from-bottom-2 duration-200">
                  <div className="flex items-center gap-2 overflow-hidden">
                    <Paperclip className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span className="truncate">Media attached ({attachedMediaType}): {attachedMediaUrl.substring(attachedMediaUrl.lastIndexOf('/') + 1)}</span>
                  </div>
                  <Button 
                    type="button" 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => setAttachedMediaUrl('')} 
                    className="h-6 w-6 p-0 text-destructive hover:bg-destructive-bg rounded-lg"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              )}

              <form onSubmit={handleSendMessage} className="flex gap-2 items-center">
                {/* File Attachment Upload Trigger */}
                <input 
                  type="file" 
                  id="chat-media-attachment-upload" 
                  className="hidden" 
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    if (file.size > 10 * 1024 * 1024) {
                      toast.error('File size exceeds 10MB limit');
                      return;
                    }
                    try {
                      setIsUploadingMedia(true);
                      const formData = new FormData();
                      formData.append('file', file);
                      const res = await axios.post(`${WHATSAPP_BASE_URL}/campaigns/upload`, formData);
                      
                      const rootUrl = WHATSAPP_BASE_URL.replace(/\/api$/, '');
                      setAttachedMediaUrl(`${rootUrl}${res.data.url}`);
                      setAttachedMediaType(res.data.type === 'application' ? 'document' : res.data.type);
                      toast.success('File attached successfully');
                    } catch (err) {
                      toast.error('Failed to upload file');
                    } finally {
                      setIsUploadingMedia(false);
                    }
                  }}
                />
                
                <Button 
                  type="button"
                  variant="outline"
                  size="icon" 
                  className="h-12 w-12 rounded-xl border-border text-text-secondary hover:bg-muted shrink-0"
                  disabled={isUploadingMedia}
                  onClick={() => document.getElementById('chat-media-attachment-upload')?.click()}
                >
                  {isUploadingMedia ? (
                    <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  ) : (
                    <Paperclip className="h-4 w-4" />
                  )}
                </Button>

                <Input 
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder={isUploadingMedia ? "Uploading attachment..." : "Type a message..."}
                  className="flex-1 bg-muted border-border rounded-xl h-12 font-medium"
                  disabled={isUploadingMedia}
                />
                
                <Button 
                  type="submit" 
                  size="icon" 
                  className="h-12 w-12 rounded-xl bg-primary hover:bg-brand-hover text-white shadow-lg shadow-primary/20 shrink-0"
                  disabled={isUploadingMedia || (!newMessage.trim() && !attachedMediaUrl)}
                >
                  <Send className="h-5 w-5" />
                </Button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <div className="h-24 w-24 bg-brand-soft rounded-full flex items-center justify-center mb-6 border border-brand-soft shadow-inner">
              <MessageSquare className="h-10 w-10 text-primary" />
            </div>
            <h3 className="text-xl font-bold text-foreground ">Select a conversation</h3>
            <p className="text-sm text-text-secondary max-w-xs mt-2 font-medium">
              Choose a contact from the list to start chatting in real-time with your connected WhatsApp node.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
