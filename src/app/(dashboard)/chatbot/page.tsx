'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { ChatbotFlow, chatbotService } from '@/services/chatbot'
import { PlusCircle, Edit2, Copy, Trash, Zap, Loader2, Workflow, MessageSquare, Calendar, GitFork } from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'
import { Badge } from '@/components/ui/badge'
import { RoleGuard } from '@/components/RoleGuard'
import { cn } from '@/lib/utils'
import { PageHeader } from '@/components/page-header/PageHeader'

import { TemplateSelectionModal } from '@/components/chatbot/TemplateSelectionModal'
import { ChatbotTemplate } from '@/constants/chatbot-templates'

export default function ChatbotPage() {
  const router = useRouter()
  const [flows, setFlows] = useState<ChatbotFlow[]>([])
  const [loading, setLoading] = useState(true)
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false)
  const { toast } = useToast()

  const loadFlows = async () => {
    try {
      setLoading(true)
      const data = await chatbotService.getFlows()
      setFlows(data)
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load chatbot flows',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadFlows()
  }, [])

  const handleDelete = async (id: string) => {
    try {
      await chatbotService.deleteFlow(id)
      toast({
        title: 'Success',
        description: 'Flow deleted successfully',
      })
      loadFlows()
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete flow',
        variant: 'destructive',
      })
    }
  }

  const handleDuplicate = async (id: string) => {
    try {
      await chatbotService.duplicateFlow(id)
      toast({
        title: 'Success',
        description: 'Flow duplicated successfully',
      })
      loadFlows()
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to duplicate flow',
        variant: 'destructive',
      })
    }
  }

  const handleToggle = async (flow: ChatbotFlow) => {
    setTogglingId(flow.id)
    try {
      const result = await chatbotService.toggleFlow(flow.id)
      setFlows(prev =>
        prev.map(f => (f.id === flow.id ? { ...f, is_active: result.is_active } : f))
      )
      toast({
        title: result.is_active ? 'Flow Activated' : 'Flow Deactivated',
        description: result.is_active
          ? `"${flow.name}" will now send welcome messages.`
          : `"${flow.name}" has been paused.`,
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update flow status',
        variant: 'destructive',
      })
    } finally {
      setTogglingId(null)
    }
  }

  return (
    <RoleGuard allowedFeatures={['chatbot']}>
      <div className="flex flex-col gap-6 max-w-[1400px] mx-auto w-full pb-10">
          
          {/* Page Header */}
          <PageHeader
            title="Chatbot Flows"
            description="Automate conversations and build interactive funnels."
            icon={<Workflow className="h-5 w-5 text-brand " />}
            actions={
              <Button 
                variant="default"
                onClick={() => setIsTemplateModalOpen(true)}
                className="w-full sm:w-auto bg-brand hover:bg-brand-hover text-white text-[12.5px] font-extrabold rounded-full shadow-sm transition-all h-10 px-5 flex items-center justify-center gap-2 shrink-0 h-auto w-auto"
              >
                <PlusCircle className="w-4 h-4" /> 
                Create Flow
              </Button>
            }
          />

          {/* Content area */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex flex-col bg-card border border-border rounded-xl p-5 shadow-sm space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full skeleton shrink-0" />
                    <div className="space-y-1.5 flex-1">
                      <div className="h-4 w-3/4 skeleton" />
                      <div className="h-3 w-1/2 skeleton" />
                    </div>
                  </div>
                  <div className="h-12 w-full skeleton rounded-lg" />
                  <div className="flex items-center justify-between pt-2 border-t border-border ">
                    <div className="h-4 w-16 skeleton" />
                    <div className="h-6 w-12 skeleton rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              {flows.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 bg-card border border-border rounded-xl shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
                  <div className="h-20 w-20 mb-5 rounded-full bg-destructive-bg flex items-center justify-center text-brand border border-destructive border-dashed">
                    <Zap className="h-8 w-8 animate-pulse" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground ">No flows created yet</h3>
                  <p className="text-[14px] text-text-secondary mb-8 text-center max-w-md mt-2 leading-relaxed font-medium">
                    Automate your inbound conversations, qualify leads, and provide instant support by building your first chatbot flow.
                  </p>
                  <Button 
                    variant="default"
                    onClick={() => router.push('/chatbot/builder/new')}
                    className="crm-gradient-brand text-white text-[13px] font-extrabold rounded-full h-11 px-6 shadow-md transition-all border border-transparent flex items-center justify-center gap-2 h-auto w-auto"
                  >
                    <PlusCircle className="w-4 h-4" /> Create First Flow
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {flows.map((flow) => (
                    <div
                      key={flow.id}
                      className={cn(
 'flex flex-col bg-card border border-border rounded-xl shadow-[0_2px_12px_rgba(0,0,0,0.03)] transition-all duration-300 overflow-hidden group hover:shadow-md hover:border-border ',
                        !flow.is_active && 'opacity-90'
                      )}
                    >
                      <div className="p-5 flex-1 flex flex-col relative">
                        <div className="flex gap-4 items-start mb-4">
                          <div className="h-10 w-10 shrink-0 rounded-full bg-muted border border-border flex items-center justify-center group-hover:bg-muted transition-colors">
                            <MessageSquare className="h-4 w-4 text-brand" />
                          </div>
                          <div className="flex-1 min-w-0 pt-0.5">
                            <h3 className="text-[15px] font-bold text-foreground truncate" title={flow.name}>{flow.name}</h3>
                            <p className="text-[12px] text-text-secondary line-clamp-2 mt-1 leading-snug font-medium">
                              {flow.description || 'No description provided.'}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2 mb-5">
                           <Badge className="bg-muted border-none text-foreground font-extrabold text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-sm">
                             {flow.trigger}
                           </Badge>
                           <Badge className="bg-muted border-none text-foreground font-extrabold text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-sm flex items-center gap-1">
                             <GitFork className="h-3 w-3" /> {flow.nodes?.length || 0} Nodes
                           </Badge>
                        </div>

                        {/* Status Toggle */}
                        <div className="flex items-center justify-between mt-auto pt-4 border-t border-border ">
                          <div className="flex items-center gap-2">
                            {flow.is_active
                              ? <div className="h-2.5 w-2.5 rounded-full bg-success shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
                              : <div className="h-2.5 w-2.5 rounded-full bg-secondary " />
                            }
                            <span className={cn(
 'font-extrabold text-[11px] uppercase tracking-wider',
                              flow.is_active ? 'text-success ' : 'text-text-tertiary '
                            )}>
                              {flow.is_active ? 'Active' : 'Inactive'}
                            </span>
                          </div>
                          <Switch
                            checked={flow.is_active}
                            disabled={togglingId === flow.id}
                            onCheckedChange={() => handleToggle(flow)}
                            aria-label={`Toggle ${flow.name}`}
                          />
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex border-t border-border bg-muted divide-x divide-border ">
                        <Button
                          variant="ghost"
                          className="flex-1 flex items-center justify-center gap-1.5 py-3 text-[12px] font-bold text-foreground hover:text-text-tertiary hover:bg-brand-soft transition-all rounded-none h-auto"
                          onClick={() => router.push(`/chatbot/builder/${flow.id}`)}
                        >
                          <Edit2 className="w-3.5 h-3.5" /> Edit
                        </Button>
                        <Button
                          variant="ghost"
                          className="flex-1 flex items-center justify-center gap-1.5 py-3 text-[12px] font-bold text-foreground hover:text-text-tertiary hover:bg-success-bg transition-all rounded-none h-auto"
                          onClick={() => handleDuplicate(flow.id)}
                        >
                          <Copy className="w-3.5 h-3.5" /> Copy
                        </Button>
                        <Button
                          variant="ghost"
                          className="flex-1 flex items-center justify-center gap-1.5 py-3 text-[12px] font-bold text-destructive hover:text-destructive hover:bg-destructive-bg transition-all rounded-none h-auto"
                          onClick={() => handleDelete(flow.id)}
                        >
                          <Trash className="w-3.5 h-3.5" /> Delete
                        </Button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Pre-built Template Selection Modal */}
      <TemplateSelectionModal
        isOpen={isTemplateModalOpen}
        onOpenChange={setIsTemplateModalOpen}
        onSelectTemplate={(template) => {
          setIsTemplateModalOpen(false)
          if (template.id === 'blank') {
            router.push('/chatbot/builder/new')
          } else {
            router.push(`/chatbot/builder/new?template=${template.id}`)
          }
        }}
      />
    </RoleGuard>
  )
}
