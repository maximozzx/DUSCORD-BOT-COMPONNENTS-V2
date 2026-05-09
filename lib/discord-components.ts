// Discord Components V2 Types and Utilities

export const ComponentType = {
  ACTION_ROW: 1,
  BUTTON: 2,
  STRING_SELECT: 3,
  TEXT_INPUT: 4,
  USER_SELECT: 5,
  ROLE_SELECT: 6,
  MENTIONABLE_SELECT: 7,
  CHANNEL_SELECT: 8,
  SECTION: 9,
  TEXT_DISPLAY: 10,
  THUMBNAIL: 11,
  MEDIA_GALLERY: 12,
  FILE: 13,
  SEPARATOR: 14,
  CONTAINER: 17,
  LABEL: 18,
} as const

export const ButtonStyle = {
  PRIMARY: 1,
  SECONDARY: 2,
  SUCCESS: 3,
  DANGER: 4,
  LINK: 5,
  PREMIUM: 6,
} as const

export const TextInputStyle = {
  SHORT: 1,
  PARAGRAPH: 2,
} as const

// IS_COMPONENTS_V2 flag
export const MESSAGE_FLAGS = {
  IS_COMPONENTS_V2: 1 << 15, // 32768
} as const

// Types
export interface DiscordButton {
  type: typeof ComponentType.BUTTON
  style: number
  label?: string
  custom_id?: string
  url?: string
  disabled?: boolean
  emoji?: { name: string; id?: string; animated?: boolean }
}

export interface SelectOption {
  label: string
  value: string
  description?: string
  emoji?: { name: string; id?: string; animated?: boolean }
  default?: boolean
}

export interface DiscordStringSelect {
  type: typeof ComponentType.STRING_SELECT
  custom_id: string
  options: SelectOption[]
  placeholder?: string
  min_values?: number
  max_values?: number
  disabled?: boolean
}

export interface DiscordUserSelect {
  type: typeof ComponentType.USER_SELECT
  custom_id: string
  placeholder?: string
  default_values?: { id: string; type: 'user' }[]
  min_values?: number
  max_values?: number
  disabled?: boolean
}

export interface DiscordRoleSelect {
  type: typeof ComponentType.ROLE_SELECT
  custom_id: string
  placeholder?: string
  default_values?: { id: string; type: 'role' }[]
  min_values?: number
  max_values?: number
  disabled?: boolean
}

export interface DiscordChannelSelect {
  type: typeof ComponentType.CHANNEL_SELECT
  custom_id: string
  placeholder?: string
  channel_types?: number[]
  default_values?: { id: string; type: 'channel' }[]
  min_values?: number
  max_values?: number
  disabled?: boolean
}

export interface DiscordTextInput {
  type: typeof ComponentType.TEXT_INPUT
  custom_id: string
  style: number
  label?: string
  min_length?: number
  max_length?: number
  required?: boolean
  value?: string
  placeholder?: string
}

export interface DiscordActionRow {
  type: typeof ComponentType.ACTION_ROW
  components: (DiscordButton | DiscordStringSelect | DiscordUserSelect | DiscordRoleSelect | DiscordChannelSelect)[]
}

export interface DiscordTextDisplay {
  type: typeof ComponentType.TEXT_DISPLAY
  content: string
  id?: number
}

export interface DiscordThumbnail {
  type: typeof ComponentType.THUMBNAIL
  media: { url: string }
  description?: string
  spoiler?: boolean
}

export interface DiscordSection {
  type: typeof ComponentType.SECTION
  components: DiscordTextDisplay[]
  accessory?: DiscordThumbnail | DiscordButton
}

export interface DiscordMediaGalleryItem {
  media: { url: string }
  description?: string
  spoiler?: boolean
}

export interface DiscordMediaGallery {
  type: typeof ComponentType.MEDIA_GALLERY
  items: DiscordMediaGalleryItem[]
}

export interface DiscordFile {
  type: typeof ComponentType.FILE
  file: { url: string }
  spoiler?: boolean
}

export interface DiscordSeparator {
  type: typeof ComponentType.SEPARATOR
  divider?: boolean
  spacing?: 1 | 2
}

export interface DiscordContainer {
  type: typeof ComponentType.CONTAINER
  components: (DiscordActionRow | DiscordTextDisplay | DiscordSection | DiscordMediaGallery | DiscordSeparator | DiscordFile)[]
  accent_color?: number
  spoiler?: boolean
  id?: number
}

export interface DiscordLabel {
  type: typeof ComponentType.LABEL
  label: string
  description?: string
  component: DiscordTextInput | DiscordStringSelect | DiscordUserSelect | DiscordRoleSelect | DiscordChannelSelect
}

export type DiscordComponent =
  | DiscordActionRow
  | DiscordButton
  | DiscordStringSelect
  | DiscordUserSelect
  | DiscordRoleSelect
  | DiscordChannelSelect
  | DiscordTextInput
  | DiscordTextDisplay
  | DiscordThumbnail
  | DiscordSection
  | DiscordMediaGallery
  | DiscordFile
  | DiscordSeparator
  | DiscordContainer
  | DiscordLabel

export type ContainerComponent = DiscordActionRow | DiscordTextDisplay | DiscordSection | DiscordMediaGallery | DiscordSeparator | DiscordFile

export interface DiscordMessage {
  flags: number
  components: DiscordComponent[]
}

export interface DiscordModal {
  custom_id: string
  title: string
  components: DiscordLabel[]
}

// Helper functions
export function createContainer(options: {
  components: DiscordContainer['components']
  accent_color?: number
  spoiler?: boolean
  id?: number
}): DiscordContainer {
  return {
    type: ComponentType.CONTAINER,
    ...options,
  }
}

export function createActionRow(
  components: DiscordActionRow['components']
): DiscordActionRow {
  return {
    type: ComponentType.ACTION_ROW,
    components,
  }
}

export function createButton(options: Omit<DiscordButton, 'type'>): DiscordButton {
  return {
    type: ComponentType.BUTTON,
    ...options,
  }
}

export function createStringSelect(
  options: Omit<DiscordStringSelect, 'type'>
): DiscordStringSelect {
  return {
    type: ComponentType.STRING_SELECT,
    ...options,
  }
}

export function createUserSelect(
  options: Omit<DiscordUserSelect, 'type'>
): DiscordUserSelect {
  return {
    type: ComponentType.USER_SELECT,
    ...options,
  }
}

export function createRoleSelect(
  options: Omit<DiscordRoleSelect, 'type'>
): DiscordRoleSelect {
  return {
    type: ComponentType.ROLE_SELECT,
    ...options,
  }
}

export function createChannelSelect(
  options: Omit<DiscordChannelSelect, 'type'>
): DiscordChannelSelect {
  return {
    type: ComponentType.CHANNEL_SELECT,
    ...options,
  }
}

export function createTextDisplay(content: string, id?: number): DiscordTextDisplay {
  return {
    type: ComponentType.TEXT_DISPLAY,
    content,
    ...(id !== undefined && { id }),
  }
}

export function createSection(options: {
  components: DiscordTextDisplay[]
  accessory?: DiscordThumbnail | DiscordButton
}): DiscordSection {
  return {
    type: ComponentType.SECTION,
    ...options,
  }
}

export function createThumbnail(options: {
  url: string
  description?: string
  spoiler?: boolean
}): DiscordThumbnail {
  return {
    type: ComponentType.THUMBNAIL,
    media: { url: options.url },
    description: options.description,
    spoiler: options.spoiler,
  }
}

export function createSeparator(options?: {
  divider?: boolean
  spacing?: 1 | 2
}): DiscordSeparator {
  return {
    type: ComponentType.SEPARATOR,
    ...options,
  }
}

export function createMediaGallery(
  items: DiscordMediaGalleryItem[]
): DiscordMediaGallery {
  return {
    type: ComponentType.MEDIA_GALLERY,
    items,
  }
}

export function createFile(options: {
  url: string
  spoiler?: boolean
}): DiscordFile {
  return {
    type: ComponentType.FILE,
    file: { url: options.url },
    spoiler: options.spoiler,
  }
}

export function createTextInput(
  options: Omit<DiscordTextInput, 'type'>
): DiscordTextInput {
  return {
    type: ComponentType.TEXT_INPUT,
    ...options,
  }
}

export function createLabel(options: Omit<DiscordLabel, 'type'>): DiscordLabel {
  return {
    type: ComponentType.LABEL,
    ...options,
  }
}

export function createMessage(
  components: DiscordComponent[]
): DiscordMessage {
  return {
    flags: MESSAGE_FLAGS.IS_COMPONENTS_V2,
    components,
  }
}

export function createModal(options: {
  custom_id: string
  title: string
  components: DiscordLabel[]
}): DiscordModal {
  return options
}

// Color utilities
export function hexToDecimal(hex: string): number {
  return parseInt(hex.replace('#', ''), 16)
}

export function decimalToHex(decimal: number): string {
  return '#' + decimal.toString(16).padStart(6, '0')
}

// Button style names for display
export const ButtonStyleNames: Record<number, string> = {
  [ButtonStyle.PRIMARY]: 'Primary',
  [ButtonStyle.SECONDARY]: 'Secondary',
  [ButtonStyle.SUCCESS]: 'Success',
  [ButtonStyle.DANGER]: 'Danger',
  [ButtonStyle.LINK]: 'Link',
  [ButtonStyle.PREMIUM]: 'Premium',
}

// Button style colors for preview
export const ButtonStyleColors: Record<number, string> = {
  [ButtonStyle.PRIMARY]: '#5865F2',
  [ButtonStyle.SECONDARY]: '#4F545C',
  [ButtonStyle.SUCCESS]: '#3BA55C',
  [ButtonStyle.DANGER]: '#ED4245',
  [ButtonStyle.LINK]: '#4F545C',
  [ButtonStyle.PREMIUM]: '#5865F2',
}

// Component labels for UI
export const ComponentLabels: Record<number, string> = {
  [ComponentType.ACTION_ROW]: 'Botoes',
  [ComponentType.BUTTON]: 'Botao',
  [ComponentType.STRING_SELECT]: 'Menu de Selecao',
  [ComponentType.TEXT_INPUT]: 'Campo de Texto',
  [ComponentType.USER_SELECT]: 'Selecionar Usuario',
  [ComponentType.ROLE_SELECT]: 'Selecionar Cargo',
  [ComponentType.CHANNEL_SELECT]: 'Selecionar Canal',
  [ComponentType.SECTION]: 'Secao',
  [ComponentType.TEXT_DISPLAY]: 'Texto',
  [ComponentType.THUMBNAIL]: 'Thumbnail',
  [ComponentType.MEDIA_GALLERY]: 'Galeria de Midia',
  [ComponentType.FILE]: 'Arquivo',
  [ComponentType.SEPARATOR]: 'Separador',
  [ComponentType.CONTAINER]: 'Container',
  [ComponentType.LABEL]: 'Label',
}

// Component descriptions for UI
export const ComponentDescriptions: Record<number, string> = {
  [ComponentType.ACTION_ROW]: 'Linha com botoes ou menu de selecao',
  [ComponentType.BUTTON]: 'Botao interativo',
  [ComponentType.STRING_SELECT]: 'Menu dropdown com opcoes',
  [ComponentType.TEXT_INPUT]: 'Campo de entrada de texto',
  [ComponentType.USER_SELECT]: 'Selecionar usuarios do servidor',
  [ComponentType.ROLE_SELECT]: 'Selecionar cargos do servidor',
  [ComponentType.CHANNEL_SELECT]: 'Selecionar canais do servidor',
  [ComponentType.SECTION]: 'Secao com texto e thumbnail opcional',
  [ComponentType.TEXT_DISPLAY]: 'Bloco de texto com Markdown',
  [ComponentType.THUMBNAIL]: 'Imagem em miniatura',
  [ComponentType.MEDIA_GALLERY]: 'Galeria de imagens/videos',
  [ComponentType.FILE]: 'Arquivo anexado',
  [ComponentType.SEPARATOR]: 'Linha divisoria',
  [ComponentType.CONTAINER]: 'Container com borda colorida',
  [ComponentType.LABEL]: 'Campo com label para modais',
}

// Generate unique ID
export function generateId(): string {
  return Math.random().toString(36).substring(2, 9)
}
