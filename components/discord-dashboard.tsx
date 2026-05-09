'use client'

import { useState, useCallback } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { ComponentBuilder } from '@/components/component-builder'
import { DiscordPreview } from '@/components/discord-preview'
import {
  createMessage,
  MESSAGE_FLAGS,
  type DiscordComponent,
} from '@/lib/discord-components'
import {
  Bot,
  Code,
  Copy,
  Check,
  Eye,
  Maximize2,
  Info,
  Sparkles,
  Zap,
  HelpCircle,
  ExternalLink,
  BookOpen,
} from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

export default function DiscordDashboard() {
  const [components, setComponents] = useState<DiscordComponent[]>([])
  const [copied, setCopied] = useState(false)
  const [activeView, setActiveView] = useState<'preview' | 'json'>('preview')

  const getJSON = useCallback(() => {
    return JSON.stringify(createMessage(components), null, 2)
  }, [components])

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(getJSON())
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <TooltipProvider>
      <div className="flex min-h-screen flex-col bg-background">
        {/* Header */}
        <header className="sticky top-0 z-50 border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
          <div className="container flex h-14 max-w-[1600px] items-center justify-between px-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#5865F2]">
                <Bot className="h-5 w-5 text-white" />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-sm font-semibold leading-none">Discord Components V2</h1>
                <p className="text-xs text-muted-foreground">Builder Visual</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="gap-1">
                <Sparkles className="h-3 w-3" />
                <span className="hidden sm:inline">Components</span> V2
              </Badge>
              <Badge variant="outline" className="gap-1 border-green-500/30 bg-green-500/10 text-green-500">
                <Zap className="h-3 w-3" />
                Online
              </Badge>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
                    <a
                      href="https://discord.com/developers/docs/components/reference"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <BookOpen className="h-4 w-4" />
                    </a>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Documentacao Discord</TooltipContent>
              </Tooltip>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="container flex-1 px-4 py-4 max-w-[1600px]">
          <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
            {/* Left Panel - Builder */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold">Construtor</h2>
                  <p className="text-xs text-muted-foreground">
                    Monte sua mensagem arrastando e configurando componentes
                  </p>
                </div>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <HelpCircle className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <p className="font-medium">Como usar:</p>
                    <ol className="mt-1 list-decimal pl-4 text-xs">
                      <li>Adicione um Container</li>
                      <li>Adicione componentes dentro do container</li>
                      <li>Configure cada componente</li>
                      <li>Copie o JSON e use na sua API</li>
                    </ol>
                  </TooltipContent>
                </Tooltip>
              </div>
              <ComponentBuilder
                components={components}
                setComponents={setComponents}
              />
            </div>

            {/* Right Panel - Preview & JSON */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Tabs value={activeView} onValueChange={(v) => setActiveView(v as 'preview' | 'json')}>
                  <TabsList className="h-9">
                    <TabsTrigger value="preview" className="gap-1.5 text-xs">
                      <Eye className="h-3.5 w-3.5" />
                      Preview
                    </TabsTrigger>
                    <TabsTrigger value="json" className="gap-1.5 text-xs">
                      <Code className="h-3.5 w-3.5" />
                      JSON
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
                <div className="flex items-center gap-2">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
                        <Maximize2 className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Expandir</span>
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-3xl">
                      <DialogHeader>
                        <DialogTitle>Preview do Discord</DialogTitle>
                      </DialogHeader>
                      <div className="mt-4">
                        <DiscordPreview components={components} />
                      </div>
                    </DialogContent>
                  </Dialog>
                  <Button
                    onClick={copyToClipboard}
                    size="sm"
                    className="h-8 gap-1.5 bg-[#5865F2] text-xs hover:bg-[#4752C4]"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Copiado!
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copiar JSON
                      </>
                    )}
                  </Button>
                </div>
              </div>

              <Card className="overflow-hidden">
                <CardContent className="p-0">
                  {activeView === 'preview' ? (
                    <div className="p-4">
                      <DiscordPreview components={components} />
                    </div>
                  ) : (
                    <ScrollArea className="h-[400px]">
                      <pre className="p-4 text-xs">
                        <code className="text-[#dcddde]">{getJSON()}</code>
                      </pre>
                    </ScrollArea>
                  )}
                </CardContent>
              </Card>

              {/* Info Cards */}
              <div className="grid gap-3 sm:grid-cols-2">
                <Card>
                  <CardContent className="p-4">
                    <div className="mb-2 flex items-center gap-2">
                      <Info className="h-4 w-4 text-[#5865F2]" />
                      <h3 className="text-sm font-medium">Componentes V2</h3>
                    </div>
                    <ul className="space-y-1 text-xs text-muted-foreground">
                      <li className="flex items-center gap-1.5">
                        <span className="h-1 w-1 rounded-full bg-[#5865F2]" />
                        Containers com cor de destaque
                      </li>
                      <li className="flex items-center gap-1.5">
                        <span className="h-1 w-1 rounded-full bg-[#5865F2]" />
                        Secoes com Thumbnails
                      </li>
                      <li className="flex items-center gap-1.5">
                        <span className="h-1 w-1 rounded-full bg-[#5865F2]" />
                        Galerias de Midia
                      </li>
                      <li className="flex items-center gap-1.5">
                        <span className="h-1 w-1 rounded-full bg-[#5865F2]" />
                        Arquivos e Spoilers
                      </li>
                    </ul>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="mb-2 flex items-center gap-2">
                      <Zap className="h-4 w-4 text-yellow-500" />
                      <h3 className="text-sm font-medium">Dicas</h3>
                    </div>
                    <ul className="space-y-1 text-xs text-muted-foreground">
                      <li className="flex items-center gap-1.5">
                        <span className="h-1 w-1 rounded-full bg-yellow-500" />
                        Use flag {MESSAGE_FLAGS.IS_COMPONENTS_V2} para V2
                      </li>
                      <li className="flex items-center gap-1.5">
                        <span className="h-1 w-1 rounded-full bg-yellow-500" />
                        Maximo de 5 botoes por Action Row
                      </li>
                      <li className="flex items-center gap-1.5">
                        <span className="h-1 w-1 rounded-full bg-yellow-500" />
                        Select Menus ficam sozinhos
                      </li>
                      <li className="flex items-center gap-1.5">
                        <span className="h-1 w-1 rounded-full bg-yellow-500" />
                        40 componentes por mensagem
                      </li>
                    </ul>
                  </CardContent>
                </Card>
              </div>

              {/* API Setup Info */}
              <Card className="border-[#5865F2]/30 bg-[#5865F2]/5">
                <CardContent className="p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <ExternalLink className="h-4 w-4 text-[#5865F2]" />
                    <h3 className="text-sm font-medium">Configurar Bot</h3>
                  </div>
                  <p className="mb-2 text-xs text-muted-foreground">
                    Para usar este JSON no seu bot, configure as variaveis de ambiente e 
                    a URL de interacoes no Discord Developer Portal.
                  </p>
                  <div className="rounded-lg bg-background/50 p-2">
                    <code className="text-xs text-muted-foreground">
                      POST /api/discord/interactions
                    </code>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="border-t py-3">
          <div className="container flex items-center justify-between px-4 text-xs text-muted-foreground max-w-[1600px]">
            <p>Discord Components V2 Builder</p>
            <a
              href="https://discord.com/developers/docs/components/overview"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 hover:text-foreground"
            >
              <ExternalLink className="h-3 w-3" />
              Documentacao
            </a>
          </div>
        </footer>
      </div>
    </TooltipProvider>
  )
}
