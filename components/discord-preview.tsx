'use client'

import { useState } from 'react'
import {
  ComponentType,
  ButtonStyle,
  ButtonStyleColors,
  type DiscordComponent,
  type DiscordContainer,
  type DiscordActionRow,
  type DiscordButton,
  type DiscordStringSelect,
  type DiscordTextDisplay,
  type DiscordSeparator,
  type DiscordSection,
  type DiscordMediaGallery,
  type DiscordFile,
  type SelectOption,
  decimalToHex,
} from '@/lib/discord-components'
import { Eye, EyeOff, ChevronDown, ExternalLink, FileIcon, ImageIcon } from 'lucide-react'

interface DiscordPreviewProps {
  components: DiscordComponent[]
}

export function DiscordPreview({ components }: DiscordPreviewProps) {
  if (components.length === 0) {
    return (
      <div className="rounded-lg bg-[#313338] p-6 text-center">
        <div className="text-[#b5bac1]">
          <p className="text-sm">Nenhum componente adicionado</p>
          <p className="mt-1 text-xs text-[#6d6f78]">
            Adicione componentes no painel ao lado
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-lg bg-[#313338] p-4 font-sans text-[#dcddde]">
      <div className="flex items-start gap-4">
        <div className="h-10 w-10 shrink-0 rounded-full bg-[#5865F2]" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-white">Seu Bot</span>
            <span className="rounded bg-[#5865F2] px-1.5 py-0.5 text-[10px] font-medium text-white">
              BOT
            </span>
            <span className="text-xs text-[#a3a6aa]">Agora</span>
          </div>
          <div className="mt-2 space-y-2">
            {components.map((component, i) => (
              <ComponentRenderer key={i} component={component} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function ComponentRenderer({ component }: { component: DiscordComponent }) {
  switch (component.type) {
    case ComponentType.CONTAINER:
      return <ContainerPreview container={component as DiscordContainer} />
    case ComponentType.ACTION_ROW:
      return <ActionRowPreview row={component as DiscordActionRow} />
    case ComponentType.TEXT_DISPLAY:
      return <TextDisplayPreview text={component as DiscordTextDisplay} />
    case ComponentType.SEPARATOR:
      return <SeparatorPreview separator={component as DiscordSeparator} />
    case ComponentType.SECTION:
      return <SectionPreview section={component as DiscordSection} />
    case ComponentType.MEDIA_GALLERY:
      return <MediaGalleryPreview gallery={component as DiscordMediaGallery} />
    case ComponentType.FILE:
      return <FilePreview file={component as DiscordFile} />
    default:
      return null
  }
}

function ContainerPreview({ container }: { container: DiscordContainer }) {
  const [revealed, setRevealed] = useState(!container.spoiler)
  const accentColor = container.accent_color
    ? decimalToHex(container.accent_color)
    : '#5865F2'

  return (
    <div
      className="relative overflow-hidden rounded-lg bg-[#2b2d31]"
      style={{ borderLeft: `4px solid ${accentColor}` }}
    >
      {container.spoiler && !revealed && (
        <button
          onClick={() => setRevealed(true)}
          className="absolute inset-0 z-10 flex items-center justify-center bg-[#1e1f22]/90 backdrop-blur-sm transition-colors hover:bg-[#1e1f22]/80"
        >
          <div className="flex items-center gap-2 text-[#b5bac1]">
            <EyeOff className="h-5 w-5" />
            <span className="text-sm font-medium">Clique para revelar</span>
          </div>
        </button>
      )}
      <div className="space-y-2 p-4">
        {container.components.map((comp, i) => (
          <ComponentRenderer key={i} component={comp} />
        ))}
      </div>
    </div>
  )
}

function SectionPreview({ section }: { section: DiscordSection }) {
  return (
    <div className="flex items-start gap-4">
      <div className="flex-1 space-y-1">
        {section.components.map((text, i) => (
          <TextDisplayPreview key={i} text={text} />
        ))}
      </div>
      {section.accessory && (
        <div className="shrink-0">
          {section.accessory.type === ComponentType.THUMBNAIL && (
            <ThumbnailPreview url={(section.accessory as any).media.url} spoiler={(section.accessory as any).spoiler} />
          )}
          {section.accessory.type === ComponentType.BUTTON && (
            <ButtonPreview button={section.accessory as DiscordButton} />
          )}
        </div>
      )}
    </div>
  )
}

function ThumbnailPreview({ url, spoiler }: { url: string; spoiler?: boolean }) {
  const [revealed, setRevealed] = useState(!spoiler)

  return (
    <div className="relative h-16 w-16 overflow-hidden rounded">
      {spoiler && !revealed ? (
        <button
          onClick={() => setRevealed(true)}
          className="flex h-full w-full items-center justify-center bg-[#1e1f22]"
        >
          <EyeOff className="h-4 w-4 text-[#b5bac1]" />
        </button>
      ) : (
        <img src={url || '/placeholder.svg'} alt="" className="h-full w-full object-cover" />
      )}
    </div>
  )
}

function MediaGalleryPreview({ gallery }: { gallery: DiscordMediaGallery }) {
  const items = gallery.items.slice(0, 4)
  const gridClass = items.length === 1 ? 'grid-cols-1' : items.length === 2 ? 'grid-cols-2' : 'grid-cols-2'

  return (
    <div className={`grid ${gridClass} gap-1 overflow-hidden rounded-lg`}>
      {items.map((item, i) => (
        <MediaItemPreview key={i} item={item} />
      ))}
    </div>
  )
}

function MediaItemPreview({ item }: { item: DiscordMediaGallery['items'][0] }) {
  const [revealed, setRevealed] = useState(!item.spoiler)

  return (
    <div className="relative aspect-video bg-[#1e1f22]">
      {item.spoiler && !revealed ? (
        <button
          onClick={() => setRevealed(true)}
          className="flex h-full w-full items-center justify-center"
        >
          <div className="flex flex-col items-center gap-1 text-[#b5bac1]">
            <EyeOff className="h-5 w-5" />
            <span className="text-xs">Spoiler</span>
          </div>
        </button>
      ) : (
        <>
          {item.media.url ? (
            <img src={item.media.url} alt={item.description || ''} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <ImageIcon className="h-8 w-8 text-[#6d6f78]" />
            </div>
          )}
        </>
      )}
    </div>
  )
}

function FilePreview({ file }: { file: DiscordFile }) {
  const [revealed, setRevealed] = useState(!file.spoiler)
  const fileName = file.file.url ? file.file.url.split('/').pop() || 'arquivo' : 'arquivo.txt'

  if (file.spoiler && !revealed) {
    return (
      <button
        onClick={() => setRevealed(true)}
        className="flex w-full items-center gap-3 rounded-lg border border-[#1e1f22] bg-[#2b2d31] p-3 text-left transition-colors hover:bg-[#32353b]"
      >
        <EyeOff className="h-5 w-5 text-[#b5bac1]" />
        <span className="text-sm text-[#b5bac1]">Arquivo oculto - clique para revelar</span>
      </button>
    )
  }

  return (
    <div className="flex items-center gap-3 rounded-lg border border-[#1e1f22] bg-[#2b2d31] p-3">
      <FileIcon className="h-8 w-8 text-[#b5bac1]" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-[#00a8fc]">{fileName}</p>
        <p className="text-xs text-[#6d6f78]">Arquivo</p>
      </div>
      {file.file.url && (
        <a
          href={file.file.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#b5bac1] transition-colors hover:text-white"
        >
          <ExternalLink className="h-5 w-5" />
        </a>
      )}
    </div>
  )
}

function ActionRowPreview({ row }: { row: DiscordActionRow }) {
  return (
    <div className="flex flex-wrap gap-2">
      {row.components.map((comp, i) => {
        if (comp.type === ComponentType.BUTTON) {
          return <ButtonPreview key={i} button={comp as DiscordButton} />
        }
        if (comp.type === ComponentType.STRING_SELECT) {
          return <SelectPreview key={i} select={comp as DiscordStringSelect} />
        }
        return null
      })}
    </div>
  )
}

function ButtonPreview({ button }: { button: DiscordButton }) {
  const bgColor = ButtonStyleColors[button.style] || ButtonStyleColors[ButtonStyle.SECONDARY]
  const isLink = button.style === ButtonStyle.LINK

  return (
    <button
      className="flex items-center gap-2 rounded px-4 py-2 text-sm font-medium text-white transition-all hover:brightness-110 active:brightness-90 disabled:cursor-not-allowed disabled:opacity-50"
      style={{ backgroundColor: bgColor }}
      disabled={button.disabled}
    >
      {button.emoji && <span>{button.emoji.name}</span>}
      {button.label || 'Botao'}
      {isLink && <ExternalLink className="h-3 w-3" />}
    </button>
  )
}

function SelectPreview({ select }: { select: DiscordStringSelect }) {
  const [isOpen, setIsOpen] = useState(false)
  const [selected, setSelected] = useState<SelectOption | null>(
    select.options.find((o) => o.default) || null
  )

  return (
    <div className="relative w-full">
      <button
        className="flex w-full items-center justify-between rounded bg-[#1e1f22] px-3 py-2 text-sm text-[#b5bac1] transition-colors hover:bg-[#232428] disabled:cursor-not-allowed disabled:opacity-50"
        onClick={() => setIsOpen(!isOpen)}
        disabled={select.disabled}
      >
        <span className="truncate">{selected?.label || select.placeholder || 'Selecionar...'}</span>
        <ChevronDown className={`ml-2 h-4 w-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && (
        <div className="absolute z-20 mt-1 w-full rounded bg-[#1e1f22] p-1 shadow-xl">
          {select.options.map((option, i) => (
            <button
              key={i}
              className="flex w-full flex-col items-start rounded px-3 py-2 text-left text-sm transition-colors hover:bg-[#36393f]"
              onClick={() => {
                setSelected(option)
                setIsOpen(false)
              }}
            >
              <span className="flex items-center gap-2 text-[#dcddde]">
                {option.emoji && <span>{option.emoji.name}</span>}
                {option.label}
              </span>
              {option.description && (
                <span className="mt-0.5 text-xs text-[#6d6f78]">{option.description}</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function TextDisplayPreview({ text }: { text: DiscordTextDisplay }) {
  const parseMarkdown = (content: string) => {
    return content
      // Headers
      .replace(/^### (.+)$/gm, '<h3 class="text-base font-semibold text-white mb-0.5">$1</h3>')
      .replace(/^## (.+)$/gm, '<h2 class="text-lg font-semibold text-white mb-0.5">$1</h2>')
      .replace(/^# (.+)$/gm, '<h1 class="text-xl font-bold text-white mb-1">$1</h1>')
      // Bold and italic
      .replace(/\*\*\*(.+?)\*\*\*/g, '<strong class="font-bold italic text-white">$1</strong>')
      .replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold text-white">$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/__(.+?)__/g, '<u>$1</u>')
      .replace(/~~(.+?)~~/g, '<del class="opacity-60">$1</del>')
      // Code
      .replace(/```(\w*)\n?([\s\S]*?)```/g, '<pre class="rounded bg-[#1e1f22] p-2 text-sm my-1 overflow-x-auto"><code>$2</code></pre>')
      .replace(/`(.+?)`/g, '<code class="rounded bg-[#1e1f22] px-1.5 py-0.5 text-sm">$1</code>')
      // Lists
      .replace(/^- (.+)$/gm, '<li class="ml-4 list-disc">$1</li>')
      .replace(/^\* (.+)$/gm, '<li class="ml-4 list-disc">$1</li>')
      .replace(/^\d+\. (.+)$/gm, '<li class="ml-4 list-decimal">$1</li>')
      // Spoiler
      .replace(/\|\|(.+?)\|\|/g, '<span class="bg-[#1e1f22] hover:bg-transparent px-1 rounded cursor-pointer transition-colors">$1</span>')
      // Subtext
      .replace(/-# (.+)$/gm, '<span class="text-xs text-[#a3a6aa]">$1</span>')
      // Links
      .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" class="text-[#00a8fc] hover:underline" target="_blank" rel="noopener noreferrer">$1</a>')
      // Line breaks
      .replace(/\n/g, '<br/>')
  }

  return (
    <div
      className="text-sm leading-relaxed text-[#dcddde] [&>ul]:space-y-0.5 [&>ol]:space-y-0.5"
      dangerouslySetInnerHTML={{ __html: parseMarkdown(text.content) }}
    />
  )
}

function SeparatorPreview({ separator }: { separator: DiscordSeparator }) {
  const spacing = separator.spacing === 2 ? 'my-4' : 'my-2'
  
  if (separator.divider === false) {
    return <div className={spacing} />
  }
  
  return (
    <div className={spacing}>
      <div className="h-px bg-[#3f4147]" />
    </div>
  )
}

export { ButtonStyleColors }
