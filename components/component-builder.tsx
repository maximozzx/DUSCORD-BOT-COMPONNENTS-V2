'use client'

import { useState, useCallback } from 'react'
import {
  ComponentType,
  ButtonStyle,
  createContainer,
  createActionRow,
  createButton,
  createStringSelect,
  createTextDisplay,
  createSeparator,
  createSection,
  createThumbnail,
  createMediaGallery,
  createFile,
  hexToDecimal,
  decimalToHex,
  generateId,
  ComponentLabels,
  type DiscordComponent,
  type DiscordButton,
  type DiscordStringSelect,
  type SelectOption,
  type DiscordTextDisplay,
  type DiscordSeparator,
  type DiscordContainer,
  type DiscordActionRow,
  type DiscordSection,
  type DiscordMediaGallery,
  type DiscordFile,
  type ContainerComponent,
} from '@/lib/discord-components'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import {
  Trash2,
  Plus,
  ChevronDown,
  ChevronUp,
  Box,
  Type,
  Minus,
  MousePointer2,
  List,
  Image,
  FileText,
  Layout,
  Grip,
  Settings2,
  Palette,
  EyeOff,
  Link2,
  Copy,
} from 'lucide-react'

interface ComponentBuilderProps {
  components: DiscordComponent[]
  setComponents: (components: DiscordComponent[]) => void
}

// Component type definitions for add menu
const CONTAINER_COMPONENTS = [
  { type: 'text', label: 'Texto', icon: Type, description: 'Bloco de texto com Markdown' },
  { type: 'buttons', label: 'Botoes', icon: MousePointer2, description: 'Linha de botoes clicaveis' },
  { type: 'select', label: 'Menu de Selecao', icon: List, description: 'Dropdown com opcoes' },
  { type: 'section', label: 'Secao', icon: Layout, description: 'Texto com thumbnail lateral' },
  { type: 'gallery', label: 'Galeria', icon: Image, description: 'Grade de imagens' },
  { type: 'file', label: 'Arquivo', icon: FileText, description: 'Anexar arquivo' },
  { type: 'separator', label: 'Separador', icon: Minus, description: 'Linha divisoria' },
]

export function ComponentBuilder({ components, setComponents }: ComponentBuilderProps) {
  const addContainer = () => {
    const newContainer = createContainer({
      components: [
        createTextDisplay('# Bem-vindo!\n\nPersonalize este container adicionando componentes.'),
      ],
      accent_color: hexToDecimal('#5865F2'),
    })
    setComponents([...components, newContainer])
  }

  const updateComponent = (index: number, updated: DiscordComponent) => {
    const newComponents = [...components]
    newComponents[index] = updated
    setComponents(newComponents)
  }

  const removeComponent = (index: number) => {
    setComponents(components.filter((_, i) => i !== index))
  }

  const moveComponent = (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === components.length - 1)
    ) {
      return
    }
    const newComponents = [...components]
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    ;[newComponents[index], newComponents[targetIndex]] = [
      newComponents[targetIndex],
      newComponents[index],
    ]
    setComponents(newComponents)
  }

  const duplicateComponent = (index: number) => {
    const component = components[index]
    const duplicate = JSON.parse(JSON.stringify(component))
    const newComponents = [...components]
    newComponents.splice(index + 1, 0, duplicate)
    setComponents(newComponents)
  }

  return (
    <div className="space-y-4">
      {/* Add Container Button */}
      <Button
        onClick={addContainer}
        className="w-full gap-2 bg-[#5865F2] hover:bg-[#4752C4]"
      >
        <Plus className="h-4 w-4" />
        Adicionar Container
      </Button>

      {/* Components List */}
      {components.length === 0 ? (
        <div className="rounded-lg border-2 border-dashed border-border/50 p-8 text-center">
          <Box className="mx-auto mb-3 h-10 w-10 text-muted-foreground/50" />
          <p className="text-sm font-medium text-muted-foreground">Nenhum container ainda</p>
          <p className="mt-1 text-xs text-muted-foreground/70">
            Clique no botao acima para comecar
          </p>
        </div>
      ) : (
        <ScrollArea className="h-[calc(100vh-300px)] pr-4">
          <div className="space-y-3">
            {components.map((component, index) => (
              <ContainerEditor
                key={index}
                container={component as DiscordContainer}
                index={index}
                total={components.length}
                onUpdate={(updated) => updateComponent(index, updated)}
                onRemove={() => removeComponent(index)}
                onMove={(dir) => moveComponent(index, dir)}
                onDuplicate={() => duplicateComponent(index)}
              />
            ))}
          </div>
        </ScrollArea>
      )}
    </div>
  )
}

interface ContainerEditorProps {
  container: DiscordContainer
  index: number
  total: number
  onUpdate: (container: DiscordContainer) => void
  onRemove: () => void
  onMove: (direction: 'up' | 'down') => void
  onDuplicate: () => void
}

function ContainerEditor({
  container,
  index,
  total,
  onUpdate,
  onRemove,
  onMove,
  onDuplicate,
}: ContainerEditorProps) {
  const [isOpen, setIsOpen] = useState(true)
  const [showSettings, setShowSettings] = useState(false)
  const [accentColor, setAccentColor] = useState(
    container.accent_color ? decimalToHex(container.accent_color) : '#5865F2'
  )

  const updateAccentColor = (color: string) => {
    setAccentColor(color)
    onUpdate({ ...container, accent_color: hexToDecimal(color) })
  }

  const addComponent = (type: string) => {
    let newComponent: ContainerComponent

    switch (type) {
      case 'text':
        newComponent = createTextDisplay('Digite seu texto aqui...')
        break
      case 'buttons':
        newComponent = createActionRow([
          createButton({
            style: ButtonStyle.PRIMARY,
            label: 'Botao',
            custom_id: 'btn_' + generateId(),
          }),
        ])
        break
      case 'select':
        newComponent = createActionRow([
          createStringSelect({
            custom_id: 'select_' + generateId(),
            placeholder: 'Selecione uma opcao',
            options: [
              { label: 'Opcao 1', value: 'opt1' },
              { label: 'Opcao 2', value: 'opt2' },
            ],
          }),
        ])
        break
      case 'section':
        newComponent = createSection({
          components: [createTextDisplay('Texto da secao')],
          accessory: createThumbnail({ url: '' }),
        })
        break
      case 'gallery':
        newComponent = createMediaGallery([
          { media: { url: '' }, description: 'Imagem 1' },
        ])
        break
      case 'file':
        newComponent = createFile({ url: '' })
        break
      case 'separator':
      default:
        newComponent = createSeparator({ divider: true, spacing: 1 })
        break
    }

    onUpdate({
      ...container,
      components: [...container.components, newComponent],
    })
  }

  const updateChild = (childIndex: number, updated: ContainerComponent) => {
    const newComponents = [...container.components]
    newComponents[childIndex] = updated
    onUpdate({ ...container, components: newComponents })
  }

  const removeChild = (childIndex: number) => {
    onUpdate({
      ...container,
      components: container.components.filter((_, i) => i !== childIndex),
    })
  }

  const moveChild = (childIndex: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && childIndex === 0) ||
      (direction === 'down' && childIndex === container.components.length - 1)
    ) {
      return
    }
    const newComponents = [...container.components]
    const targetIndex = direction === 'up' ? childIndex - 1 : childIndex + 1
    ;[newComponents[childIndex], newComponents[targetIndex]] = [
      newComponents[targetIndex],
      newComponents[childIndex],
    ]
    onUpdate({ ...container, components: newComponents })
  }

  return (
    <div
      className="overflow-hidden rounded-lg border bg-card"
      style={{ borderLeftWidth: '4px', borderLeftColor: accentColor }}
    >
      {/* Container Header */}
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <div className="flex items-center gap-2 border-b bg-card/50 px-3 py-2">
          <Grip className="h-4 w-4 cursor-grab text-muted-foreground" />
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="sm" className="h-auto gap-2 p-1">
              <Box className="h-4 w-4 text-primary" />
              <span className="font-medium">Container {index + 1}</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </Button>
          </CollapsibleTrigger>
          <div className="flex-1" />
          <Badge variant="secondary" className="text-xs">
            {container.components.length} itens
          </Badge>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => setShowSettings(!showSettings)}
            >
              <Settings2 className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={onDuplicate}
            >
              <Copy className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => onMove('up')}
              disabled={index === 0}
            >
              <ChevronUp className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => onMove('down')}
              disabled={index === total - 1}
            >
              <ChevronDown className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={onRemove}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className="border-b bg-muted/30 p-3">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <Palette className="h-4 w-4 text-muted-foreground" />
                <Label className="text-xs">Cor</Label>
                <Input
                  type="color"
                  value={accentColor}
                  onChange={(e) => updateAccentColor(e.target.value)}
                  className="h-8 w-14 cursor-pointer p-1"
                />
                <Input
                  type="text"
                  value={accentColor}
                  onChange={(e) => updateAccentColor(e.target.value)}
                  className="h-8 w-24 text-xs"
                />
              </div>
              <div className="flex items-center gap-2">
                <EyeOff className="h-4 w-4 text-muted-foreground" />
                <Label className="text-xs">Spoiler</Label>
                <Switch
                  checked={container.spoiler || false}
                  onCheckedChange={(checked) => onUpdate({ ...container, spoiler: checked })}
                />
              </div>
            </div>
          </div>
        )}

        <CollapsibleContent>
          <div className="space-y-2 p-3">
            {/* Child Components */}
            {container.components.map((child, childIndex) => (
              <ChildComponentEditor
                key={childIndex}
                component={child}
                index={childIndex}
                total={container.components.length}
                onUpdate={(updated) => updateChild(childIndex, updated)}
                onRemove={() => removeChild(childIndex)}
                onMove={(dir) => moveChild(childIndex, dir)}
              />
            ))}

            {/* Add Component Buttons */}
            <div className="rounded-lg border border-dashed border-border/50 p-3">
              <p className="mb-2 text-xs font-medium text-muted-foreground">Adicionar componente:</p>
              <div className="flex flex-wrap gap-1.5">
                {CONTAINER_COMPONENTS.map((comp) => (
                  <Button
                    key={comp.type}
                    variant="outline"
                    size="sm"
                    className="h-7 gap-1.5 text-xs"
                    onClick={() => addComponent(comp.type)}
                  >
                    <comp.icon className="h-3.5 w-3.5" />
                    {comp.label}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  )
}

interface ChildComponentEditorProps {
  component: ContainerComponent
  index: number
  total: number
  onUpdate: (component: ContainerComponent) => void
  onRemove: () => void
  onMove: (direction: 'up' | 'down') => void
}

function ChildComponentEditor({
  component,
  index,
  total,
  onUpdate,
  onRemove,
  onMove,
}: ChildComponentEditorProps) {
  const [isOpen, setIsOpen] = useState(false)

  const getIcon = () => {
    switch (component.type) {
      case ComponentType.TEXT_DISPLAY:
        return <Type className="h-4 w-4" />
      case ComponentType.ACTION_ROW:
        const hasSelect = (component as DiscordActionRow).components.some(
          (c) => c.type === ComponentType.STRING_SELECT
        )
        return hasSelect ? <List className="h-4 w-4" /> : <MousePointer2 className="h-4 w-4" />
      case ComponentType.SEPARATOR:
        return <Minus className="h-4 w-4" />
      case ComponentType.SECTION:
        return <Layout className="h-4 w-4" />
      case ComponentType.MEDIA_GALLERY:
        return <Image className="h-4 w-4" />
      case ComponentType.FILE:
        return <FileText className="h-4 w-4" />
      default:
        return <Box className="h-4 w-4" />
    }
  }

  const getLabel = () => {
    switch (component.type) {
      case ComponentType.TEXT_DISPLAY:
        const content = (component as DiscordTextDisplay).content
        return content.length > 30 ? content.substring(0, 30) + '...' : content
      case ComponentType.ACTION_ROW:
        const row = component as DiscordActionRow
        const hasSelect = row.components.some((c) => c.type === ComponentType.STRING_SELECT)
        if (hasSelect) return 'Menu de Selecao'
        return `${row.components.length} botao(s)`
      case ComponentType.SEPARATOR:
        return 'Separador'
      case ComponentType.SECTION:
        return 'Secao'
      case ComponentType.MEDIA_GALLERY:
        return `Galeria (${(component as DiscordMediaGallery).items.length} itens)`
      case ComponentType.FILE:
        return 'Arquivo'
      default:
        return ComponentLabels[component.type] || 'Componente'
    }
  }

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <div className="rounded-lg border bg-background">
        <div className="flex items-center gap-2 px-2 py-1.5">
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="sm" className="h-auto flex-1 justify-start gap-2 p-1">
              {getIcon()}
              <span className="truncate text-xs">{getLabel()}</span>
              <ChevronDown className={`ml-auto h-3.5 w-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </Button>
          </CollapsibleTrigger>
          <div className="flex items-center">
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => onMove('up')}
              disabled={index === 0}
            >
              <ChevronUp className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => onMove('down')}
              disabled={index === total - 1}
            >
              <ChevronDown className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-destructive"
              onClick={onRemove}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        <CollapsibleContent>
          <div className="border-t p-3">
            {component.type === ComponentType.TEXT_DISPLAY && (
              <TextDisplayEditor
                text={component as DiscordTextDisplay}
                onUpdate={onUpdate}
              />
            )}
            {component.type === ComponentType.ACTION_ROW && (
              <ActionRowEditor
                row={component as DiscordActionRow}
                onUpdate={onUpdate}
              />
            )}
            {component.type === ComponentType.SEPARATOR && (
              <SeparatorEditor
                separator={component as DiscordSeparator}
                onUpdate={onUpdate}
              />
            )}
            {component.type === ComponentType.SECTION && (
              <SectionEditor
                section={component as DiscordSection}
                onUpdate={onUpdate}
              />
            )}
            {component.type === ComponentType.MEDIA_GALLERY && (
              <MediaGalleryEditor
                gallery={component as DiscordMediaGallery}
                onUpdate={onUpdate}
              />
            )}
            {component.type === ComponentType.FILE && (
              <FileEditor
                file={component as DiscordFile}
                onUpdate={onUpdate}
              />
            )}
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  )
}

// Text Display Editor
function TextDisplayEditor({
  text,
  onUpdate,
}: {
  text: DiscordTextDisplay
  onUpdate: (text: DiscordTextDisplay) => void
}) {
  return (
    <div className="space-y-2">
      <Label className="text-xs text-muted-foreground">
        Suporta Markdown: **negrito**, *italico*, # titulos, - listas, etc.
      </Label>
      <Textarea
        value={text.content}
        onChange={(e) => onUpdate({ ...text, content: e.target.value })}
        placeholder="Digite seu texto..."
        className="min-h-[80px] resize-y text-sm"
      />
    </div>
  )
}

// Action Row Editor
function ActionRowEditor({
  row,
  onUpdate,
}: {
  row: DiscordActionRow
  onUpdate: (row: DiscordActionRow) => void
}) {
  const hasSelect = row.components.some((c) => c.type === ComponentType.STRING_SELECT)

  const addButton = () => {
    if (row.components.length >= 5 || hasSelect) return
    const newButton = createButton({
      style: ButtonStyle.SECONDARY,
      label: 'Novo Botao',
      custom_id: 'btn_' + generateId(),
    })
    onUpdate({ ...row, components: [...row.components, newButton] })
  }

  const updateChild = (index: number, updated: DiscordButton | DiscordStringSelect) => {
    const newComponents = [...row.components]
    newComponents[index] = updated
    onUpdate({ ...row, components: newComponents })
  }

  const removeChild = (index: number) => {
    onUpdate({ ...row, components: row.components.filter((_, i) => i !== index) })
  }

  if (hasSelect) {
    const select = row.components[0] as DiscordStringSelect
    return (
      <SelectEditor
        select={select}
        onUpdate={(updated) => updateChild(0, updated)}
      />
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-xs text-muted-foreground">
          Botoes ({row.components.length}/5)
        </Label>
        <Button
          variant="outline"
          size="sm"
          onClick={addButton}
          disabled={row.components.length >= 5}
          className="h-7 gap-1.5 text-xs"
        >
          <Plus className="h-3.5 w-3.5" />
          Botao
        </Button>
      </div>
      <div className="space-y-2">
        {row.components.map((child, index) => (
          <ButtonEditor
            key={index}
            button={child as DiscordButton}
            index={index}
            onUpdate={(updated) => updateChild(index, updated)}
            onRemove={() => removeChild(index)}
          />
        ))}
      </div>
    </div>
  )
}

// Button Editor
function ButtonEditor({
  button,
  index,
  onUpdate,
  onRemove,
}: {
  button: DiscordButton
  index: number
  onUpdate: (button: DiscordButton) => void
  onRemove: () => void
}) {
  const isLink = button.style === ButtonStyle.LINK

  return (
    <div className="rounded-lg border bg-muted/30 p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">Botao {index + 1}</span>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 text-destructive"
          onClick={onRemove}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="text-xs">Texto</Label>
          <Input
            value={button.label || ''}
            onChange={(e) => onUpdate({ ...button, label: e.target.value })}
            placeholder="Texto do botao"
            className="h-8 text-sm"
            maxLength={80}
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Estilo</Label>
          <Select
            value={String(button.style)}
            onValueChange={(v) => onUpdate({ ...button, style: Number(v) })}
          >
            <SelectTrigger className="h-8 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={String(ButtonStyle.PRIMARY)}>
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded bg-[#5865F2]" />
                  Primary (Azul)
                </div>
              </SelectItem>
              <SelectItem value={String(ButtonStyle.SECONDARY)}>
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded bg-[#4F545C]" />
                  Secondary (Cinza)
                </div>
              </SelectItem>
              <SelectItem value={String(ButtonStyle.SUCCESS)}>
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded bg-[#3BA55C]" />
                  Success (Verde)
                </div>
              </SelectItem>
              <SelectItem value={String(ButtonStyle.DANGER)}>
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded bg-[#ED4245]" />
                  Danger (Vermelho)
                </div>
              </SelectItem>
              <SelectItem value={String(ButtonStyle.LINK)}>
                <div className="flex items-center gap-2">
                  <Link2 className="h-3 w-3" />
                  Link (URL externa)
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        {isLink ? (
          <div className="space-y-1.5 sm:col-span-2">
            <Label className="text-xs">URL</Label>
            <Input
              value={button.url || ''}
              onChange={(e) => onUpdate({ ...button, url: e.target.value })}
              placeholder="https://exemplo.com"
              className="h-8 text-sm"
            />
          </div>
        ) : (
          <div className="space-y-1.5">
            <Label className="text-xs">Custom ID</Label>
            <Input
              value={button.custom_id || ''}
              onChange={(e) => onUpdate({ ...button, custom_id: e.target.value })}
              placeholder="btn_identificador"
              className="h-8 text-sm"
            />
          </div>
        )}
        <div className="flex items-center gap-2">
          <Switch
            id={`disabled-${index}`}
            checked={button.disabled || false}
            onCheckedChange={(checked) => onUpdate({ ...button, disabled: checked })}
          />
          <Label htmlFor={`disabled-${index}`} className="text-xs">
            Desabilitado
          </Label>
        </div>
      </div>
    </div>
  )
}

// Select Editor
function SelectEditor({
  select,
  onUpdate,
}: {
  select: DiscordStringSelect
  onUpdate: (select: DiscordStringSelect) => void
}) {
  const addOption = () => {
    if (select.options.length >= 25) return
    const newOption: SelectOption = {
      label: `Opcao ${select.options.length + 1}`,
      value: `opt_${generateId()}`,
    }
    onUpdate({ ...select, options: [...select.options, newOption] })
  }

  const updateOption = (index: number, updated: SelectOption) => {
    const newOptions = [...select.options]
    newOptions[index] = updated
    onUpdate({ ...select, options: newOptions })
  }

  const removeOption = (index: number) => {
    if (select.options.length <= 1) return
    onUpdate({ ...select, options: select.options.filter((_, i) => i !== index) })
  }

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="text-xs">Custom ID</Label>
          <Input
            value={select.custom_id}
            onChange={(e) => onUpdate({ ...select, custom_id: e.target.value })}
            placeholder="select_id"
            className="h-8 text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Placeholder</Label>
          <Input
            value={select.placeholder || ''}
            onChange={(e) => onUpdate({ ...select, placeholder: e.target.value })}
            placeholder="Selecione uma opcao..."
            className="h-8 text-sm"
          />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-xs text-muted-foreground">
            Opcoes ({select.options.length}/25)
          </Label>
          <Button
            variant="outline"
            size="sm"
            onClick={addOption}
            disabled={select.options.length >= 25}
            className="h-7 gap-1.5 text-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            Opcao
          </Button>
        </div>
        <div className="space-y-2">
          {select.options.map((option, index) => (
            <div key={index} className="rounded-lg border bg-muted/30 p-2">
              <div className="grid gap-2 sm:grid-cols-3">
                <Input
                  value={option.label}
                  onChange={(e) => updateOption(index, { ...option, label: e.target.value })}
                  placeholder="Label"
                  className="h-7 text-xs"
                />
                <Input
                  value={option.value}
                  onChange={(e) => updateOption(index, { ...option, value: e.target.value })}
                  placeholder="Valor"
                  className="h-7 text-xs"
                />
                <div className="flex items-center gap-1">
                  <Input
                    value={option.description || ''}
                    onChange={(e) => updateOption(index, { ...option, description: e.target.value })}
                    placeholder="Descricao (opcional)"
                    className="h-7 text-xs"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 shrink-0 text-destructive"
                    onClick={() => removeOption(index)}
                    disabled={select.options.length <= 1}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// Separator Editor
function SeparatorEditor({
  separator,
  onUpdate,
}: {
  separator: DiscordSeparator
  onUpdate: (separator: DiscordSeparator) => void
}) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="flex items-center gap-2">
        <Switch
          checked={separator.divider !== false}
          onCheckedChange={(checked) => onUpdate({ ...separator, divider: checked })}
        />
        <Label className="text-xs">Mostrar linha</Label>
      </div>
      <div className="flex items-center gap-2">
        <Label className="text-xs">Espacamento:</Label>
        <Select
          value={String(separator.spacing || 1)}
          onValueChange={(v) => onUpdate({ ...separator, spacing: Number(v) as 1 | 2 })}
        >
          <SelectTrigger className="h-8 w-24 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1">Pequeno</SelectItem>
            <SelectItem value="2">Grande</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}

// Section Editor
function SectionEditor({
  section,
  onUpdate,
}: {
  section: DiscordSection
  onUpdate: (section: DiscordSection) => void
}) {
  const updateText = (index: number, content: string) => {
    const newComponents = [...section.components]
    newComponents[index] = createTextDisplay(content)
    onUpdate({ ...section, components: newComponents })
  }

  const updateThumbnail = (url: string) => {
    onUpdate({
      ...section,
      accessory: createThumbnail({ url }),
    })
  }

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <Label className="text-xs">Texto da Secao</Label>
        <Textarea
          value={section.components[0]?.content || ''}
          onChange={(e) => updateText(0, e.target.value)}
          placeholder="Texto..."
          className="min-h-[60px] text-sm"
        />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs">URL da Thumbnail</Label>
        <Input
          value={(section.accessory as any)?.media?.url || ''}
          onChange={(e) => updateThumbnail(e.target.value)}
          placeholder="https://exemplo.com/imagem.png"
          className="h-8 text-sm"
        />
      </div>
    </div>
  )
}

// Media Gallery Editor
function MediaGalleryEditor({
  gallery,
  onUpdate,
}: {
  gallery: DiscordMediaGallery
  onUpdate: (gallery: DiscordMediaGallery) => void
}) {
  const addItem = () => {
    onUpdate({
      ...gallery,
      items: [...gallery.items, { media: { url: '' }, description: '' }],
    })
  }

  const updateItem = (index: number, url: string, description?: string) => {
    const newItems = [...gallery.items]
    newItems[index] = { media: { url }, description }
    onUpdate({ ...gallery, items: newItems })
  }

  const removeItem = (index: number) => {
    if (gallery.items.length <= 1) return
    onUpdate({ ...gallery, items: gallery.items.filter((_, i) => i !== index) })
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-xs text-muted-foreground">
          Imagens ({gallery.items.length})
        </Label>
        <Button
          variant="outline"
          size="sm"
          onClick={addItem}
          className="h-7 gap-1.5 text-xs"
        >
          <Plus className="h-3.5 w-3.5" />
          Imagem
        </Button>
      </div>
      <div className="space-y-2">
        {gallery.items.map((item, index) => (
          <div key={index} className="flex items-center gap-2">
            <Input
              value={item.media.url}
              onChange={(e) => updateItem(index, e.target.value, item.description)}
              placeholder="URL da imagem"
              className="h-8 text-sm"
            />
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 shrink-0 text-destructive"
              onClick={() => removeItem(index)}
              disabled={gallery.items.length <= 1}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  )
}

// File Editor
function FileEditor({
  file,
  onUpdate,
}: {
  file: DiscordFile
  onUpdate: (file: DiscordFile) => void
}) {
  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <Label className="text-xs">URL do Arquivo</Label>
        <Input
          value={file.file.url}
          onChange={(e) => onUpdate({ ...file, file: { url: e.target.value } })}
          placeholder="https://exemplo.com/arquivo.pdf"
          className="h-8 text-sm"
        />
      </div>
      <div className="flex items-center gap-2">
        <Switch
          checked={file.spoiler || false}
          onCheckedChange={(checked) => onUpdate({ ...file, spoiler: checked })}
        />
        <Label className="text-xs">Marcar como spoiler</Label>
      </div>
    </div>
  )
}
