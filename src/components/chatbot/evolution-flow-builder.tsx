'use client'

import { MediaPreview } from '@/components/messaging/MediaPreview'
import { CAPTION_MAX, checkMedia, isSecureLink, MEDIA_ACCEPT, MEDIA_HINT } from '@/lib/whatsappMedia'
import { useState, useCallback, useEffect, memo, useMemo, useRef } from 'react'
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  NodeTypes,
  applyNodeChanges,
  applyEdgeChanges,
  OnNodesChange,
  OnEdgesChange,
  BackgroundVariant,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { ChatbotNode, ChatbotEdge, MessageNodeData, FlowNodeData, ConditionNodeData, AiNodeData } from '@/types/nodes'
import {
  PlusCircle,
  ArrowLeft,
  Loader2,
  Trash2,
  LayoutTemplate,
  Save,
  MessageSquare,
  Sparkles,
  GitBranch,
  Smartphone,
  Eye,
  Sliders,
  Zap,
  Info,
  Check,
  PanelRight,
  Upload,
  X,
} from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useToast } from '@/components/ui/use-toast'
import { ChatbotFlow, chatbotService } from '@/services/chatbot'
import { TemplateSelectionModal, ChatbotTemplate } from '@/components/chatbot/TemplateSelectionModal'
import { cn } from '@/lib/utils'
import api from '@/lib/api/client'

import MessageNode from '@/components/reactflow/MessageNode'
import ConditionNode from '@/components/reactflow/ConditionNode'
import FlowNode from '@/components/reactflow/FlowNode'
import AiNode from '@/components/reactflow/AiNode'

const nodeTypes: NodeTypes = {
  message: MessageNode,
  condition: ConditionNode,
  flow: FlowNode,
  ai: AiNode,
}

const initialNodes: ChatbotNode[] = [
  {
    id: 'flow-1',
    type: 'flow',
    position: { x: 280, y: 50 },
    data: {
      label: 'Evolution Welcome Flow',
      content: 'Triggered when a keyword matches',
      trigger: 'hello',
    } as FlowNodeData,
  },
  {
    id: '1',
    type: 'message',
    position: { x: 280, y: 180 },
    data: {
      label: 'Welcome Message',
      content: '[Hi|Hello] {{name}}! How can we assist you today?\n\n1. Pricing & Plans\n2. Talk with Support',
      messageType: 'text',
    } as MessageNodeData,
  },
]

const initialEdges: ChatbotEdge[] = [
  { id: 'e1-2', source: 'flow-1', target: '1' },
]

interface Props {
  flowId: string | null
  isNew?: boolean
  mode?: 'user' | 'template'
  onSave?: (flow: any) => void | Promise<void>
}

const NodeProperties = memo(({
  node,
  onChange,
  onDelete,
}: {
  node: ChatbotNode
  onChange: (data: Partial<ChatbotNode['data']>) => void
  onDelete: (id: string) => void
}) => {
  const [activeTab, setActiveTab] = useState<'config' | 'preview'>('config')
  const [isUploadingMedia, setIsUploadingMedia] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()

  if (node.type === 'message') {
    const data = node.data as MessageNodeData
    const content = data.content || ''

    const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (!file) return

      // Refused here, before the upload, if WhatsApp would not take it.
      const { problem } = checkMedia(file)
      if (problem) {
        toast({ title: 'This file cannot be used', description: problem, variant: 'destructive' })
        if (fileInputRef.current) fileInputRef.current.value = ''
        return
      }

      try {
        setIsUploadingMedia(true)
        const formData = new FormData()
        formData.append('file', file)
        formData.append('folder', 'whatsapp-chat')
        formData.append('purpose', 'whatsapp')

        let detectedType: 'image' | 'video' | 'audio' | 'document' = 'document'
        if (file.type.startsWith('image/')) detectedType = 'image'
        else if (file.type.startsWith('video/')) detectedType = 'video'
        else if (file.type.startsWith('audio/')) detectedType = 'audio'

        const res = await api.post('/storage/r2/upload-media', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })

        if (res.data?.success && res.data?.url) {
          onChange({
            ...data,
            media_url: res.data.url,
            media_type: res.data.media_type || detectedType,
          })
          toast({
            title: 'Uploaded to R2',
            description: `Successfully uploaded ${file.name}`,
          })
        } else {
          toast({
            title: 'Upload Failed',
            description: res.data?.message || 'Failed to upload media to R2',
            variant: 'destructive',
          })
        }
      } catch (err: any) {
        console.error('R2 Upload error:', err)
        toast({
          title: 'Upload Error',
          description: err?.response?.data?.message || err.message || 'Failed to upload media to R2',
          variant: 'destructive',
        })
      } finally {
        setIsUploadingMedia(false)
        if (fileInputRef.current) fileInputRef.current.value = ''
      }
    }

    const insertVariable = (token: string) => {
      onChange({ ...data, content: content ? `${content} ${token}` : token })
    }

    // Parse preview with dummy contact name
    const simulatedPreview = content
      ? content
          .replace(/\[(.*?)\]/g, (_, opts) => opts.split('|')[0] || '')
          .replace(/{{name}}/g, 'Alex')
      : 'Hello Alex! How can we assist you today?'

    return (
      <div className="flex flex-col h-full space-y-4">
        {/* Node Tabs */}
        <div role="tablist" aria-label="Node editor panels" className="flex items-center gap-1 p-1 bg-muted rounded-xl">
          <button /* TODO: Segment Control */
            role="tab"
            aria-selected={activeTab === 'config'}
            aria-controls="node-panel-config"
            onClick={() => setActiveTab('config')}
            className={cn(
 'flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer',
              activeTab === 'config'
                ? 'bg-card text-foreground shadow-2xs'
                : 'text-text-secondary hover:text-foreground '
            )}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Config</span>
          </button>
          <button /* TODO: Segment Control */
            role="tab"
            aria-selected={activeTab === 'preview'}
            aria-controls="node-panel-preview"
            onClick={() => setActiveTab('preview')}
            className={cn(
 'flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer',
              activeTab === 'preview'
                ? 'bg-card text-brand shadow-2xs'
                : 'text-text-secondary hover:text-foreground '
            )}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>WhatsApp Preview</span>
          </button>
        </div>

        {activeTab === 'config' ? (
          <div className="space-y-4 flex-1">
            <div>
              <Label className="text-xs font-bold uppercase tracking-wider text-text-secondary">
                Step Title
              </Label>
              <Input
                value={data.label || ''}
                onChange={(e) => onChange({ ...data, label: e.target.value })}
                placeholder="e.g. Welcome Greeting"
                className="mt-1 h-9 text-xs rounded-xl bg-muted border-border "
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-bold uppercase tracking-wider text-text-secondary">
                  Media Attachment (Optional)
                </Label>
                {data.media_url && (
                  <button
                    type="button"
                    onClick={() => onChange({ ...data, media_url: undefined })}
                    className="text-xs font-semibold text-destructive hover:text-destructive transition-colors flex items-center gap-1"
                  >
                    <X className="w-3 h-3" />
                    Remove Media
                  </button>
                )}
              </div>

              <div className="flex gap-2 items-center">
                <Input
                  value={data.media_url || ''}
                  onChange={(e) => onChange({ ...data, media_url: e.target.value })}
                  placeholder="https://... or upload to R2"
                  className="h-9 text-xs rounded-xl bg-muted border-border flex-1"
                />

                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  onChange={handleMediaUpload}
                  accept={MEDIA_ACCEPT}
                />

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isUploadingMedia}
                  onClick={() => fileInputRef.current?.click()}
                  className="h-9 px-2.5 rounded-xl border-border bg-card text-xs font-semibold gap-1.5 shrink-0 hover:bg-muted shadow-2xs"
                  title="Upload to Cloudflare R2"
                >
                  {isUploadingMedia ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-brand " />
                  ) : (
                    <Upload className="w-3.5 h-3.5 text-text-tertiary " />
                  )}
                  <span>{isUploadingMedia ? 'Uploading...' : 'Upload'}</span>
                </Button>

                <div className="w-24 shrink-0">
                  <select
                    value={data.media_type || 'image'}
                    onChange={(e) => onChange({ ...data, media_type: e.target.value as any })}
                    className="h-9 w-full text-xs rounded-xl bg-muted border border-border px-2 outline-none font-medium text-foreground "
                  >
                    <option value="image">Image</option>
                    <option value="video">Video</option>
                    <option value="audio">Audio</option>
                    <option value="document">Document</option>
                  </select>
                </div>
              </div>
              <MediaPreview url={data.media_url} type={data.media_type} />
              {data.media_url && !isSecureLink(data.media_url) && (
                <p className="text-xs font-medium text-destructive">The link must start with https:// or WhatsApp cannot fetch it.</p>
              )}
              <p className="text-xs text-text-tertiary">{MEDIA_HINT}.</p>
              {data.media_url && content.length > CAPTION_MAX && (
                <p className="text-xs text-text-tertiary">The text is longer than a caption ({CAPTION_MAX} characters), so it is sent as a separate message after the file.</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <Label className="text-xs font-bold uppercase tracking-wider text-text-secondary">
                  Message Copy
                </Label>
                <span className="text-xs text-text-tertiary font-mono">
                  {content.length} chars
                </span>
              </div>
              <Textarea
                value={content}
                onChange={(e) => onChange({ ...data, content: e.target.value })}
                placeholder="Type the message sent to the WhatsApp user..."
                className="h-36 text-xs leading-relaxed rounded-xl bg-muted border-border custom-scrollbar resize-none"
              />
            </div>

            {/* Helper Tokens */}
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-text-tertiary uppercase tracking-wider">
                Quick Insert Helpers
              </span>
              <div className="flex flex-wrap gap-1.5">
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => insertVariable('{{name}}')}
                  className="px-2 py-1 rounded-md bg-muted text-foreground border border-border text-xs font-mono font-bold hover:bg-muted transition-colors h-auto w-auto"
                >
                  + &#123;&#123;name&#125;&#125;
                </Button>
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => insertVariable('[Hi|Hello|Hey]')}
                  className="px-2 py-1 rounded-md bg-muted text-foreground border border-border text-xs font-mono font-bold hover:bg-muted transition-colors h-auto w-auto"
                >
                  + Spintax
                </Button>
              </div>
            </div>

            <div className="text-xs text-text-secondary space-y-1 mt-2">
              <div className="flex items-center gap-1 font-bold text-foreground ">
                <Info className="w-3.5 h-3.5 text-text-tertiary" />
                <span>Message Tips</span>
              </div>
              <p className="leading-snug">
                Use numbers (e.g. 1, 2) in your text to prompt the user for the next response in your flow.
              </p>
            </div>

            <div className="pt-3 border-t border-border mt-auto">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onDelete(node.id)}
                className="w-full text-xs font-bold text-destructive hover:bg-destructive-bg border-destructive-border h-9 rounded-xl"
              >
                <Trash2 className="h-3.5 w-3.5 mr-1.5" /> Delete Message Step
              </Button>
            </div>
          </div>
        ) : (
          /* Live WhatsApp Bubble Preview */
          <div className="space-y-3">
            <div className="flex items-center gap-1.5 text-xs text-text-secondary font-medium">
              <Smartphone className="w-3.5 h-3.5" />
              <span>Recipient View Simulator</span>
            </div>

            <div className="p-4 rounded-lg bg-[#E5DDD5] border border-border shadow-inner flex flex-col justify-end min-h-[220px]">
              <div className="max-w-[90%] bg-card text-foreground p-3 rounded-lg rounded-tl-sm shadow-sm text-xs whitespace-pre-wrap leading-relaxed space-y-1">
                {data.media_url && (
                  <div className="mb-2 w-full rounded-md overflow-hidden bg-muted flex items-center justify-center">
                    {data.media_type === 'video' ? (
                      <video src={data.media_url} controls className="w-full h-auto max-h-[160px] object-cover" />
                    ) : data.media_type === 'audio' ? (
                      <audio src={data.media_url} controls className="w-full h-8" />
                    ) : data.media_type === 'document' ? (
                      <a href={data.media_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-3 w-full justify-center">
                        <span className="font-medium underline text-xs text-info">Download Document</span>
                      </a>
                    ) : (
                      <img src={data.media_url} alt="Media message" className="w-full h-auto max-h-[160px] object-cover" loading="lazy" />
                    )}
                  </div>
                )}
                {simulatedPreview && <p>{simulatedPreview}</p>}
                <div className="text-xs text-text-tertiary text-right flex items-center justify-end gap-1 font-mono">
                  <span>10:45 AM</span>
                  <Check className="w-3 h-3 text-info" />
                </div>
              </div>
            </div>

            <p className="text-xs text-text-tertiary text-center">
              Spintax and &#123;&#123;name&#125;&#125; variables are evaluated live when sent by Evolution engine.
            </p>
          </div>
        )}
      </div>
    )
  }

  if (node.type === 'flow') {
    const data = node.data as FlowNodeData
    return (
      <div className="space-y-4">
        <div>
          <Label className="text-xs font-bold uppercase tracking-wider text-text-secondary">
            Flow Trigger Keyword
          </Label>
          <Input
            value={data.trigger || ''}
            onChange={(e) => onChange({ ...data, trigger: e.target.value })}
            placeholder="e.g. hello, quote, or *"
            className="mt-1 h-9 text-xs rounded-xl font-mono font-bold bg-muted border-border "
          />
          <p className="text-xs text-text-tertiary mt-1">
            Type an exact keyword or <code className="bg-secondary px-1 py-0.5 rounded text-xs font-bold">*</code> for all inbound messages.
          </p>
        </div>

        <div>
          <Label className="text-xs font-bold uppercase tracking-wider text-text-secondary">
            Flow Notes
          </Label>
          <Textarea
            value={data.content || ''}
            onChange={(e) => onChange({ ...data, content: e.target.value })}
            placeholder="Description for this trigger..."
            className="mt-1 h-24 text-xs rounded-xl bg-muted border-border resize-none"
          />
        </div>
      </div>
    )
  }

  if (node.type === 'condition') {
    const data = node.data as ConditionNodeData
    return (
      <div className="space-y-4">
        <div>
          <Label className="text-xs font-bold uppercase tracking-wider text-text-secondary">
            Condition Label
          </Label>
          <Input
            value={data.label || ''}
            onChange={(e) => onChange({ ...data, label: e.target.value })}
            placeholder="e.g. Check Service Choice"
            className="mt-1 h-9 text-xs rounded-xl bg-muted border-border "
          />
        </div>

        <div>
          <Label className="text-xs font-bold uppercase tracking-wider text-text-secondary">
            Matching Expression / Keyword
          </Label>
          <Input
            value={data.condition || ''}
            onChange={(e) => onChange({ ...data, condition: e.target.value })}
            placeholder="e.g. 1 or yes"
            className="mt-1 h-9 text-xs font-mono font-bold rounded-xl bg-muted border-border "
          />
        </div>

        <div className="pt-3 border-t border-border mt-auto">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onDelete(node.id)}
            className="w-full text-xs font-bold text-destructive hover:bg-destructive-bg border-destructive-border h-9 rounded-xl"
          >
            <Trash2 className="h-3.5 w-3.5 mr-1.5" /> Delete Branch Node
          </Button>
        </div>
      </div>
    )
  }

  if (node.type === 'ai') {
    const data = node.data as AiNodeData
    return (
      <div className="space-y-4">
        {/* Tab switcher: Config vs Preview */}
        <div className="flex bg-muted p-0.5 rounded-xl border border-border ">
          <button
            onClick={() => setActiveTab('config')}
            className={cn(
 "flex-1 py-1.5 text-xs font-bold rounded-lg transition-all",
              activeTab === 'config'
                ? "bg-card text-purple shadow-sm"
                : "text-text-tertiary hover:text-foreground "
            )}
          >
            Config
          </button>
          <button
            onClick={() => setActiveTab('preview')}
            className={cn(
 "flex-1 py-1.5 text-xs font-bold rounded-lg transition-all",
              activeTab === 'preview'
                ? "bg-card text-purple shadow-sm"
                : "text-text-tertiary hover:text-foreground "
            )}
          >
            Preview
          </button>
        </div>

        {activeTab === 'config' ? (
          <div className="space-y-4">
            <div>
              <Label className="text-xs font-bold uppercase tracking-wider text-text-secondary">
                AI Node Label
              </Label>
              <Input
                value={data.label || ''}
                onChange={(e) => onChange({ ...data, label: e.target.value })}
                placeholder="e.g. Sales & FAQ Assistant"
                className="mt-1 h-9 text-xs rounded-xl bg-muted border-border "
              />
            </div>

            <div>
              <Label className="text-xs font-bold uppercase tracking-wider text-text-secondary flex items-center justify-between">
                <span>System Instructions / Persona</span>
                <span className="text-xs text-purple font-normal">Supports {'{{name}}'}</span>
              </Label>
              <Textarea
                value={data.system_prompt || data.prompt || ''}
                onChange={(e) => onChange({ ...data, system_prompt: e.target.value, prompt: e.target.value })}
                placeholder="You are an intelligent assistant for LeadBajaar. Answer the user courteously and concisely in 2-3 sentences based on your business context."
                className="mt-1 h-28 text-xs rounded-xl bg-muted border-border resize-none font-mono"
              />
            </div>

            <div>
              <Label className="text-xs font-bold uppercase tracking-wider text-text-secondary flex items-center justify-between">
                <span>Business Knowledge / FAQs</span>
                <span className="text-xs text-brand font-normal">Context</span>
              </Label>
              <Textarea
                value={data.knowledge_base || ''}
                onChange={(e) => onChange({ ...data, knowledge_base: e.target.value })}
                placeholder="Paste product details, pricing tiers, business hours, or policies that the AI should use to answer inquiries..."
                className="mt-1 h-24 text-xs rounded-xl bg-muted border-border resize-none"
              />
            </div>

            <div>
              <Label className="text-xs font-bold uppercase tracking-wider text-text-secondary">
                Fallback Message (On Timeout / Error)
              </Label>
              <Input
                value={data.fallback_message || ''}
                onChange={(e) => onChange({ ...data, fallback_message: e.target.value })}
                placeholder="e.g. Thanks for reaching out! A representative will connect with you shortly."
                className="mt-1 h-9 text-xs rounded-xl bg-muted border-border "
              />
            </div>

            <div className="pt-3 border-t border-border mt-auto">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onDelete(node.id)}
                className="w-full text-xs font-bold text-destructive hover:bg-destructive-bg border-destructive-border h-9 rounded-xl"
              >
                <Trash2 className="h-3.5 w-3.5 mr-1.5" /> Delete AI Agent Node
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-3 bg-purple-bg rounded-xl border border-purple text-xs text-purple space-y-1">
              <p className="font-semibold flex items-center gap-1.5 mb-1">
                <Sparkles className="w-3.5 h-3.5" /> Multi-Turn AI Agent Execution
              </p>
              <p>When a user reaches this node, the AI Agent conducts the conversation across multiple turns using your prompt and business context.</p>
              <p className="text-xs text-purple pt-1 border-t border-purple ">
                <strong>Next Step Trigger:</strong> To advance to connected subsequent nodes once the conversation finishes, instruct your prompt: <em>"Output FLOW_COMPLETED when the goal is achieved."</em>
              </p>
            </div>

            <div className="bg-[#EFEAE2] p-4 rounded-xl border border-border space-y-2">
              <div className="text-xs text-center text-text-secondary my-1 font-sans">
                WhatsApp Preview
              </div>
              <div className="bg-card p-3 rounded-2xl rounded-tl-sm shadow-sm max-w-[85%] space-y-1">
                <div className="flex items-center gap-1 text-xs text-purple font-bold">
                  <Sparkles className="w-3 h-3" /> AI Generated Reply
                </div>
                <p className="text-xs text-foreground leading-relaxed">
                  {data.system_prompt
                    ? `[AI replies intelligently according to your prompt: "${data.system_prompt.slice(0, 80)}..."]`
                    : "Hello! Based on your query, here is the information from our catalog..."}
                </p>
                <div className="text-xs text-right text-text-tertiary">10:00 AM</div>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="text-xs text-text-tertiary py-8 text-center">
      Click on any node in the canvas to configure its content and logic.
    </div>
  )
})
NodeProperties.displayName = 'NodeProperties'

export default function EvolutionFlowBuilder({ flowId, isNew, mode = 'user', onSave }: Props) {
  const searchParams = useSearchParams()
  const templateParam = searchParams?.get('template')

  const [nodes, setNodes] = useNodesState(initialNodes)
  const [edges, setEdges] = useEdgesState(initialEdges)
  const [flowName, setFlowName] = useState('New Evolution Flow')
  const [flowTrigger, setFlowTrigger] = useState('hello')
  const [flowDescription, setFlowDescription] = useState('')
  const [selectedNode, setSelectedNode] = useState<ChatbotNode | null>(null)
  const [selectedEdge, setSelectedEdge] = useState<ChatbotEdge | null>(null)
  const [isLoading, setIsLoading] = useState(!isNew)
  const [isSaving, setIsSaving] = useState(false)
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  // Hydrate template if specified in URL query params on new flow creation
  useEffect(() => {
    if (isNew && templateParam) {
      chatbotService.getEvolutionTemplateById(templateParam).then((template) => {
        if (template) {
          setNodes(template.nodes || [])
          setEdges(template.edges || [])
          setFlowName(template.name)
          setFlowTrigger(template.trigger)
          setFlowDescription(template.description)
        }
      })
    }
  }, [isNew, templateParam, setNodes, setEdges])

  const handleApplyTemplate = (template: ChatbotTemplate) => {
    setNodes(template.nodes)
    setEdges(template.edges)
    setFlowName(template.name)
    setFlowTrigger(template.trigger)
    setFlowDescription(template.description)
    setIsTemplateModalOpen(false)
    toast({
      title: 'Template Applied',
      description: `"${template.name}" template has been loaded onto your canvas.`,
    })
  }

  const loadFlow = useCallback(async (id: string) => {
    try {
      setIsLoading(true)
      let data: any;
      if (mode === 'template') {
        data = await chatbotService.getEvolutionTemplateById(id)
      } else {
        data = await chatbotService.getFlow(id)
      }
      
      setFlowName(data.name || (mode === 'template' ? 'Untitled Template' : 'Untitled Flow'))
      setFlowDescription(data.description || '')
      setFlowTrigger(data.trigger || (mode === 'template' ? '' : 'message'))

      if (data.nodes && data.nodes.length > 0) {
        setNodes(data.nodes)
        setEdges(data.edges || [])
      }
    } catch {
      toast({ title: 'Error', description: 'Failed to load flow data', variant: 'destructive' })
      if (mode !== 'template') router.push('/evolution/chatbot')
    } finally {
      setIsLoading(false)
    }
  }, [router, setNodes, setEdges, toast, mode])

  useEffect(() => {
    if (flowId && !isNew) {
      loadFlow(flowId)
    }
  }, [flowId, isNew, loadFlow])

  const onNodesChangeHandler: OnNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds) as ChatbotNode[]),
    [setNodes]
  )
  const onEdgesChangeHandler: OnEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds) as ChatbotEdge[]),
    [setEdges]
  )
  const onConnect = useCallback(
    (connection: Connection) => setEdges((eds) => addEdge(connection, eds)),
    [setEdges]
  )

  const onNodeClick = useCallback((_: React.MouseEvent, node: ChatbotNode) => {
    setSelectedNode(node)
    setSelectedEdge(null)
  }, [])

  const onEdgeClick = useCallback((_: React.MouseEvent, edge: ChatbotEdge) => {
    setSelectedEdge(edge)
    setSelectedNode(null)
  }, [])

  const addNode = (type: string) => {
    const newNode: ChatbotNode = {
      id: `${type}-${Date.now()}`,
      type,
      position: { x: 300, y: 200 + nodes.length * 50 },
      data:
        type === 'message'
          ? ({ label: 'New Message', content: 'Type your message...', messageType: 'text' } as MessageNodeData)
          : type === 'ai'
          ? ({
              label: 'AI Agent',
              content: 'Intelligent AI Reply',
              system_prompt: 'You are a helpful assistant for LeadBajaar. Answer the user courteously and concisely in 2-3 sentences based on your business context.',
              fallback_message: 'Thanks for reaching out! A representative will connect with you shortly.',
            } as AiNodeData)
          : type === 'condition'
          ? ({ label: 'Branch Condition', condition: '1' } as ConditionNodeData)
          : ({ label: 'New Step', content: '' } as FlowNodeData),
    }
    setNodes((nds) => [...nds, newNode])
    setSelectedNode(newNode)
  }

  const handleSave = async () => {
    try {
      setIsSaving(true)
      if (mode === 'template') {
        const payload = {
          name: flowName,
          description: flowDescription,
          trigger: flowTrigger,
          nodes: nodes,
          edges: edges,
        }
        if (onSave) {
          await onSave(payload)
        }
      } else {
        const payload = {
          id: isNew ? undefined : flowId!,
          name: flowName,
          description: flowDescription,
          trigger: flowTrigger,
          channel_type: 'evolution',
          nodes: nodes,
          edges: edges,
          is_active: true,
        }
        const saved = await chatbotService.saveFlow(payload)
        toast({ title: 'Success', description: 'Evolution Flow saved successfully' })
        if (onSave) onSave(saved)
      }
    } catch {
      toast({ title: 'Error', description: 'Failed to save flow', variant: 'destructive' })
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center bg-muted dark:bg-[var(--crm-bg)]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="animate-spin h-8 w-8 text-brand " />
          <p className="text-xs font-semibold text-text-secondary">Loading flow canvas...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-muted dark:bg-[var(--crm-bg)] overflow-hidden">
      
      {/* Top Header Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between px-4 py-3 bg-card border-b border-border shrink-0 gap-3 z-20">
        
        {/* Left: Back + Flow Title & Trigger */}
        <div className="flex items-center gap-3 min-w-0">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push(mode === 'template' ? '/admin/chatbot-templates' : '/evolution/chatbot')}
            className="h-9 w-9 rounded-full text-text-secondary hover:text-foreground shrink-0 hover:bg-muted "
            title="Back"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>

          <div className="flex items-center gap-1 min-w-0">
            <Input
              value={flowName}
              onChange={(e) => setFlowName(e.target.value)}
              className="w-[180px] sm:w-[240px] font-bold text-sm h-9 rounded-md bg-transparent border-transparent hover:bg-muted hover:border-border focus:bg-card px-3  focus-visible:ring-brand transition-all"
              placeholder="Flow Name"
            />
            <div className="hidden sm:flex items-center gap-2 bg-muted px-3 py-1.5 rounded-md border border-border text-xs shrink-0 transition-colors hover:border-border ">
              <Zap className="w-3.5 h-3.5 text-warning shrink-0" />
              <span className="text-xs font-bold text-text-secondary uppercase tracking-wider">Trigger:</span>
              <Input
                value={flowTrigger}
                onChange={(e) => setFlowTrigger(e.target.value)}
                className="w-[120px] h-6 text-xs font-mono font-bold border-transparent hover:border-border bg-card px-2 rounded-sm  focus-visible:ring-brand transition-all"
                placeholder="keyword"
              />
            </div>
          </div>
        </div>

        {/* Right: Quick Tools + Templates + Save */}
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsTemplateModalOpen(true)}
            className="h-9 px-3 text-xs font-bold rounded-md border-border hover:bg-muted "
          >
            <LayoutTemplate className="h-3.5 w-3.5 mr-1.5 text-brand " />
            <span>Templates</span>
          </Button>

          {/* Mobile sidebar toggle — only visible below md breakpoint */}
          <Button
            variant="outline"
            size="icon"
            onClick={() => setIsSidebarOpen(true)}
            className="md:hidden h-9 w-9 rounded-xl border-border "
            aria-label="Open node properties"
          >
            <PanelRight className="h-4 w-4 text-text-secondary" />
          </Button>

          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="bg-primary hover:bg-primary-hover text-white rounded-md h-9 px-4 text-xs font-bold transition-all cursor-pointer active:scale-95"
          >
            {isSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" /> : <Save className="h-3.5 w-3.5 mr-1.5" />}
            Save Flow
          </Button>
        </div>
      </div>

      {/* Main Flow Canvas & Drawer */}
      <div className="flex flex-1 overflow-hidden relative">
        
        {/* ReactFlow Visual Canvas */}
        <div className="flex-1 h-full relative">
          {/* Quick Add Floating Dock */}
          <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5 bg-card backdrop-blur-md p-1.5 rounded-2xl shadow-md border border-border ">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => addNode('message')}
              className="h-8 px-2.5 text-xs font-bold text-foreground hover:bg-muted rounded-xl"
            >
              <MessageSquare className="w-3.5 h-3.5 mr-1.5 text-brand " />
              Message
            </Button>
            <Button
              size="sm"
              onClick={() => addNode('ai')}
              className="h-8 px-2.5 text-xs font-bold text-white bg-purple   rounded-xl shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5 mr-1.5" />
              AI Agent
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => addNode('condition')}
              className="h-8 px-2.5 text-xs font-bold text-foreground hover:bg-muted rounded-xl"
            >
              <GitBranch className="w-3.5 h-3.5 mr-1.5 text-warning" />
              Branch
            </Button>
          </div>

          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChangeHandler}
            onEdgesChange={onEdgesChangeHandler}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onEdgeClick={onEdgeClick}
            nodeTypes={nodeTypes}
            onPaneClick={() => {
              setSelectedNode(null)
              setSelectedEdge(null)
            }}
            fitView
            fitViewOptions={{ padding: 0.3, minZoom: 0.5, maxZoom: 1.2 }}
            defaultEdgeOptions={{
              animated: true,
              style: { stroke: '#1e2d6b', strokeWidth: 2 },
            }}
          >
            <Background variant={BackgroundVariant.Dots} gap={16} size={1} color="#94A3B8" className="opacity-40" />
            <Controls className="!bg-card dark:!bg-shell-bg !border !border-border dark:!border-border !rounded-xl !shadow-sm overflow-hidden" />
            <MiniMap
              className="!bg-card dark:!bg-shell-bg !border !border-border dark:!border-border !rounded-2xl overflow-hidden !shadow-sm"
              nodeColor={() => '#1e2d6b'}
            />
          </ReactFlow>
        </div>

        {/* Right Properties Inspector Sidebar — desktop only */}
        <div className="hidden md:flex w-[320px] sm:w-[350px] flex-col border-l border-border bg-card shrink-0 z-10">
          {/* Drawer Header */}
          <div className="p-4 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-brand-soft flex items-center justify-center text-brand ">
                <Sliders className="w-3.5 h-3.5" />
              </div>
              <h3 className="font-bold text-xs uppercase tracking-wider text-foreground ">
                {selectedNode ? selectedNode.data?.label || selectedNode.type : selectedEdge ? 'Connection Properties' : 'Canvas Properties'}
              </h3>
            </div>
            {selectedNode ? (
              <Badge variant="outline" className="text-xs font-mono capitalize">
                {selectedNode.type}
              </Badge>
            ) : selectedEdge ? (
              <Badge variant="outline" className="text-xs font-mono capitalize">
                Edge
              </Badge>
            ) : null}
          </div>

          {/* Drawer Content */}
          <div className="flex-1 p-4 overflow-y-auto custom-scrollbar">
            {selectedNode ? (
              <NodeProperties
                node={selectedNode}
                onChange={(data) => {
                  setNodes((nds) =>
                    nds.map((n) =>
                      n.id === selectedNode.id ? ({ ...n, data: { ...n.data, ...data } } as ChatbotNode) : n
                    )
                  )
                  setSelectedNode((prev) => (prev ? ({ ...prev, data: { ...prev.data, ...data } } as ChatbotNode) : null))
                }}
                onDelete={(id) => {
                  setNodes((nds) => nds.filter((n) => n.id !== id))
                  setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id))
                  setSelectedNode(null)
                }}
              />
            ) : selectedEdge ? (
              <div className="flex flex-col h-full space-y-4">
                <div className="flex flex-col items-center text-center py-8 px-4 space-y-3">
                  <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center text-text-secondary">
                    <GitBranch className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-foreground ">Connection Selected</h4>
                    <p className="text-xs text-text-secondary">
                      This line connects two steps in your flow.
                    </p>
                  </div>
                </div>
                <div className="mt-auto pt-4 border-t border-border ">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setEdges((eds) => eds.filter((e) => e.id !== selectedEdge.id))
                      setSelectedEdge(null)
                    }}
                    className="w-full text-xs font-bold text-destructive hover:bg-destructive-bg hover:border-destructive-border rounded-md"
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-2" />
                    Delete Connection
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center py-12 px-4 space-y-3 text-text-tertiary">
                <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center text-text-tertiary">
                  <MessageSquare className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-foreground ">No Node Selected</h4>
                  <p className="text-xs text-text-tertiary leading-relaxed">
                    Click any node on the canvas to edit message copy, preview WhatsApp bubbles, or add a new step below.
                  </p>
                </div>
                <div className="flex flex-col gap-2 w-full max-w-[210px] mt-4">
                  <Button
                    onClick={() => addNode('message')}
                    className="w-full bg-primary hover:bg-primary-hover text-white rounded-xl h-9 text-xs font-bold transition-all shadow-sm"
                  >
                    <PlusCircle className="w-3.5 h-3.5 mr-1.5" />
                    + Message Step
                  </Button>
                  <Button
                    onClick={() => addNode('ai')}
                    className="w-full bg-purple   text-white rounded-xl h-9 text-xs font-bold transition-all shadow-sm"
                  >
                    <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                    + AI Agent Node
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => addNode('condition')}
                    className="w-full border-border text-foreground rounded-xl h-9 text-xs font-bold hover:bg-muted transition-all"
                  >
                    <GitBranch className="w-3.5 h-3.5 mr-1.5 text-warning" />
                    + Branch Condition
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Sidebar Drawer */}
        <Sheet open={isSidebarOpen} onOpenChange={setIsSidebarOpen}>
          <SheetContent side="right" className="w-[320px] sm:w-[350px] p-0 flex flex-col bg-card border-l border-border ">
            <SheetHeader className="p-4 border-b border-border flex-row items-center justify-between space-y-0">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-brand-soft flex items-center justify-center text-brand ">
                  <Sliders className="w-3.5 h-3.5" />
                </div>
                <SheetTitle className="text-xs uppercase tracking-wider font-bold">
                  {selectedNode ? selectedNode.data?.label || selectedNode.type : selectedEdge ? 'Connection Properties' : 'Canvas Properties'}
                </SheetTitle>
              </div>
              {selectedNode && (
                <Badge variant="outline" className="text-xs font-mono capitalize">
                  {selectedNode.type}
                </Badge>
              )}
            </SheetHeader>
            <div className="flex-1 p-4 overflow-y-auto custom-scrollbar">
              {selectedNode ? (
                <NodeProperties
                  node={selectedNode}
                  onChange={(data) => {
                    setNodes((nds) =>
                      nds.map((n) =>
                        n.id === selectedNode.id ? ({ ...n, data: { ...n.data, ...data } } as ChatbotNode) : n
                      )
                    )
                    setSelectedNode((prev) => (prev ? ({ ...prev, data: { ...prev.data, ...data } } as ChatbotNode) : null))
                  }}
                  onDelete={(id) => {
                    setNodes((nds) => nds.filter((n) => n.id !== id))
                    setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id))
                    setSelectedNode(null)
                    setIsSidebarOpen(false)
                  }}
                />
              ) : selectedEdge ? (
                <div className="flex flex-col h-full space-y-4 px-4 py-6">
                  <div className="flex flex-col items-center text-center py-8 space-y-3">
                    <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center text-text-secondary">
                      <GitBranch className="w-6 h-6" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-sm font-bold text-foreground ">Connection Selected</h4>
                      <p className="text-xs text-text-secondary">
                        This line connects two steps in your flow.
                      </p>
                    </div>
                  </div>
                  <div className="mt-auto pt-4 border-t border-border ">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setEdges((eds) => eds.filter((e) => e.id !== selectedEdge.id))
                        setSelectedEdge(null)
                        setIsSidebarOpen(false)
                      }}
                      className="w-full text-xs font-bold text-destructive hover:bg-destructive-bg hover:border-destructive-border rounded-md"
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-2" />
                      Delete Connection
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-center py-12 px-4 space-y-3 text-text-tertiary">
                  <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center text-text-tertiary">
                    <MessageSquare className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-foreground ">No Node Selected</h4>
                    <p className="text-xs text-text-tertiary leading-relaxed">
                      Tap any node on the canvas to edit its properties or add a new step.
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 w-full max-w-[210px] mt-4">
                    <Button
                      onClick={() => {
                        addNode('message')
                        setIsSidebarOpen(false)
                      }}
                      className="w-full bg-primary hover:bg-primary-hover text-white rounded-xl h-9 text-xs font-bold transition-all shadow-sm"
                    >
                      <PlusCircle className="w-3.5 h-3.5 mr-1.5" />
                      + Message Step
                    </Button>
                    <Button
                      onClick={() => {
                        addNode('ai')
                        setIsSidebarOpen(false)
                      }}
                      className="w-full bg-purple   text-white rounded-xl h-9 text-xs font-bold transition-all shadow-sm"
                    >
                      <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                      + AI Agent Node
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        addNode('condition')
                        setIsSidebarOpen(false)
                      }}
                      className="w-full border-border text-foreground rounded-xl h-9 text-xs font-bold hover:bg-muted transition-all"
                    >
                      <GitBranch className="w-3.5 h-3.5 mr-1.5 text-warning" />
                      + Branch Condition
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </SheetContent>
        </Sheet>

      </div>

      {/* In-Builder Template Selection Modal */}
      <TemplateSelectionModal
        isOpen={isTemplateModalOpen}
        onOpenChange={setIsTemplateModalOpen}
        onSelectTemplate={handleApplyTemplate}
      />
    </div>
  )
}
