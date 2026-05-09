import { NextRequest, NextResponse } from 'next/server'
import nacl from 'tweetnacl'

// Discord interaction types
const InteractionType = {
  PING: 1,
  APPLICATION_COMMAND: 2,
  MESSAGE_COMPONENT: 3,
  APPLICATION_COMMAND_AUTOCOMPLETE: 4,
  MODAL_SUBMIT: 5,
} as const

const InteractionResponseType = {
  PONG: 1,
  CHANNEL_MESSAGE_WITH_SOURCE: 4,
  DEFERRED_CHANNEL_MESSAGE_WITH_SOURCE: 5,
  DEFERRED_UPDATE_MESSAGE: 6,
  UPDATE_MESSAGE: 7,
  APPLICATION_COMMAND_AUTOCOMPLETE_RESULT: 8,
  MODAL: 9,
} as const

const ComponentType = {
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

const ButtonStyle = {
  PRIMARY: 1,
  SECONDARY: 2,
  SUCCESS: 3,
  DANGER: 4,
  LINK: 5,
} as const

const MESSAGE_FLAGS = {
  IS_COMPONENTS_V2: 1 << 15, // 32768
} as const

// Verify Discord request signature
async function verifyDiscordRequest(request: NextRequest): Promise<{ isValid: boolean; body: unknown }> {
  const signature = request.headers.get('X-Signature-Ed25519')
  const timestamp = request.headers.get('X-Signature-Timestamp')
  const publicKey = process.env.DISCORD_PUBLIC_KEY

  if (!signature || !timestamp || !publicKey) {
    return { isValid: false, body: null }
  }

  const body = await request.text()

  try {
    const isValid = nacl.sign.detached.verify(
      Buffer.from(timestamp + body),
      Buffer.from(signature, 'hex'),
      Buffer.from(publicKey, 'hex')
    )
    return { isValid, body: JSON.parse(body) }
  } catch {
    return { isValid: false, body: null }
  }
}

// Handle slash commands
function handleApplicationCommand(interaction: {
  data: { name: string; options?: Array<{ name: string; value: unknown }> }
  member?: { user: { username: string } }
  user?: { username: string }
}) {
  const commandName = interaction.data.name
  const username = interaction.member?.user?.username || interaction.user?.username || 'Usuario'

  switch (commandName) {
    case 'container':
      return createContainerResponse(username)
    case 'painel':
      return createPainelResponse()
    case 'componentes':
      return createComponentesListResponse()
    default:
      return {
        type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
        data: {
          content: 'Comando nao reconhecido.',
        },
      }
  }
}

// Create a container with components V2
function createContainerResponse(username: string) {
  return {
    type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
    data: {
      flags: MESSAGE_FLAGS.IS_COMPONENTS_V2,
      components: [
        {
          type: ComponentType.CONTAINER,
          accent_color: 0x5865f2, // Discord blurple
          components: [
            {
              type: ComponentType.TEXT_DISPLAY,
              content: `# Container Criado!\nOla **${username}**, este e um exemplo de Container V2 do Discord.`,
            },
            {
              type: ComponentType.SEPARATOR,
              divider: true,
              spacing: 1,
            },
            {
              type: ComponentType.TEXT_DISPLAY,
              content: '## Recursos Disponiveis\n- Botoes interativos\n- Select Menus\n- Text Display com Markdown\n- Separadores',
            },
            {
              type: ComponentType.ACTION_ROW,
              components: [
                {
                  type: ComponentType.BUTTON,
                  style: ButtonStyle.PRIMARY,
                  label: 'Criar Novo',
                  custom_id: 'create_new_container',
                },
                {
                  type: ComponentType.BUTTON,
                  style: ButtonStyle.SECONDARY,
                  label: 'Editar',
                  custom_id: 'edit_container',
                },
                {
                  type: ComponentType.BUTTON,
                  style: ButtonStyle.DANGER,
                  label: 'Remover',
                  custom_id: 'delete_container',
                },
              ],
            },
          ],
        },
      ],
    },
  }
}

// Create panel response
function createPainelResponse() {
  return {
    type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
    data: {
      flags: MESSAGE_FLAGS.IS_COMPONENTS_V2,
      components: [
        {
          type: ComponentType.CONTAINER,
          accent_color: 0x57f287, // Green
          components: [
            {
              type: ComponentType.TEXT_DISPLAY,
              content: '# Painel de Controle\nSelecione uma acao abaixo para gerenciar seus componentes.',
            },
            {
              type: ComponentType.ACTION_ROW,
              components: [
                {
                  type: ComponentType.STRING_SELECT,
                  custom_id: 'panel_action',
                  placeholder: 'Escolha uma acao...',
                  options: [
                    {
                      label: 'Criar Container',
                      value: 'create_container',
                      description: 'Cria um novo container V2',
                      emoji: { name: '📦' },
                    },
                    {
                      label: 'Criar Botoes',
                      value: 'create_buttons',
                      description: 'Adiciona botoes interativos',
                      emoji: { name: '🔘' },
                    },
                    {
                      label: 'Criar Select Menu',
                      value: 'create_select',
                      description: 'Adiciona um menu de selecao',
                      emoji: { name: '📋' },
                    },
                    {
                      label: 'Criar Modal',
                      value: 'create_modal',
                      description: 'Abre um formulario modal',
                      emoji: { name: '📝' },
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  }
}

// List available components
function createComponentesListResponse() {
  return {
    type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
    data: {
      flags: MESSAGE_FLAGS.IS_COMPONENTS_V2,
      components: [
        {
          type: ComponentType.CONTAINER,
          accent_color: 0xfee75c, // Yellow
          components: [
            {
              type: ComponentType.TEXT_DISPLAY,
              content: '# Componentes V2 Disponiveis\n\n## Layout Components\n- **Container** - Agrupa componentes visualmente\n- **Action Row** - Linha de componentes interativos\n- **Section** - Texto com acessorio\n- **Separator** - Divisor visual\n\n## Content Components\n- **Text Display** - Texto com Markdown\n- **Thumbnail** - Imagem pequena\n- **Media Gallery** - Galeria de imagens\n- **File** - Arquivo anexado\n\n## Interactive Components\n- **Button** - Botao clicavel\n- **String Select** - Menu de selecao\n- **User/Role/Channel Select** - Selecao de entidades',
            },
          ],
        },
        {
          type: ComponentType.CONTAINER,
          accent_color: 0x5865f2,
          components: [
            {
              type: ComponentType.TEXT_DISPLAY,
              content: '-# Use `/container` para criar um exemplo ou `/painel` para acessar o painel completo.',
            },
          ],
        },
      ],
    },
  }
}

// Handle component interactions (buttons, selects, etc)
function handleMessageComponent(interaction: {
  data: { custom_id: string; values?: string[]; component_type: number }
}) {
  const customId = interaction.data.custom_id
  const values = interaction.data.values

  // Handle select menu
  if (interaction.data.component_type === ComponentType.STRING_SELECT && values) {
    const selectedValue = values[0]
    
    switch (selectedValue) {
      case 'create_container':
        return createContainerResponse('Voce')
      case 'create_buttons':
        return createButtonsExample()
      case 'create_select':
        return createSelectExample()
      case 'create_modal':
        return openModal()
      default:
        return {
          type: InteractionResponseType.UPDATE_MESSAGE,
          data: {
            content: `Voce selecionou: ${selectedValue}`,
          },
        }
    }
  }

  // Handle buttons
  switch (customId) {
    case 'create_new_container':
      return openModal()
    case 'edit_container':
      return {
        type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
        data: {
          flags: MESSAGE_FLAGS.IS_COMPONENTS_V2,
          components: [
            {
              type: ComponentType.CONTAINER,
              accent_color: 0xeb459e, // Pink
              components: [
                {
                  type: ComponentType.TEXT_DISPLAY,
                  content: '# Modo de Edicao\nClique nos botoes abaixo para modificar o container.',
                },
                {
                  type: ComponentType.ACTION_ROW,
                  components: [
                    {
                      type: ComponentType.BUTTON,
                      style: ButtonStyle.PRIMARY,
                      label: 'Alterar Cor',
                      custom_id: 'change_color',
                    },
                    {
                      type: ComponentType.BUTTON,
                      style: ButtonStyle.SECONDARY,
                      label: 'Alterar Texto',
                      custom_id: 'change_text',
                    },
                  ],
                },
              ],
            },
          ],
        },
      }
    case 'delete_container':
      return {
        type: InteractionResponseType.UPDATE_MESSAGE,
        data: {
          flags: MESSAGE_FLAGS.IS_COMPONENTS_V2,
          components: [
            {
              type: ComponentType.CONTAINER,
              accent_color: 0xed4245, // Red
              components: [
                {
                  type: ComponentType.TEXT_DISPLAY,
                  content: '# Container Removido\n-# Esta mensagem sera deletada em breve.',
                },
              ],
            },
          ],
        },
      }
    default:
      return {
        type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
        data: {
          content: `Interacao recebida: ${customId}`,
          flags: 64, // Ephemeral
        },
      }
  }
}

function createButtonsExample() {
  return {
    type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
    data: {
      flags: MESSAGE_FLAGS.IS_COMPONENTS_V2,
      components: [
        {
          type: ComponentType.CONTAINER,
          accent_color: 0x5865f2,
          components: [
            {
              type: ComponentType.TEXT_DISPLAY,
              content: '# Exemplo de Botoes\nAqui estao diferentes estilos de botoes:',
            },
            {
              type: ComponentType.ACTION_ROW,
              components: [
                { type: ComponentType.BUTTON, style: ButtonStyle.PRIMARY, label: 'Primary', custom_id: 'btn_1' },
                { type: ComponentType.BUTTON, style: ButtonStyle.SECONDARY, label: 'Secondary', custom_id: 'btn_2' },
                { type: ComponentType.BUTTON, style: ButtonStyle.SUCCESS, label: 'Success', custom_id: 'btn_3' },
                { type: ComponentType.BUTTON, style: ButtonStyle.DANGER, label: 'Danger', custom_id: 'btn_4' },
                { type: ComponentType.BUTTON, style: ButtonStyle.LINK, label: 'Link', url: 'https://discord.com' },
              ],
            },
          ],
        },
      ],
    },
  }
}

function createSelectExample() {
  return {
    type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
    data: {
      flags: MESSAGE_FLAGS.IS_COMPONENTS_V2,
      components: [
        {
          type: ComponentType.CONTAINER,
          accent_color: 0x57f287,
          components: [
            {
              type: ComponentType.TEXT_DISPLAY,
              content: '# Exemplo de Select Menu\nEscolha uma opcao no menu abaixo:',
            },
            {
              type: ComponentType.ACTION_ROW,
              components: [
                {
                  type: ComponentType.STRING_SELECT,
                  custom_id: 'example_select',
                  placeholder: 'Selecione uma fruta...',
                  min_values: 1,
                  max_values: 3,
                  options: [
                    { label: 'Maca', value: 'apple', emoji: { name: '🍎' } },
                    { label: 'Banana', value: 'banana', emoji: { name: '🍌' } },
                    { label: 'Laranja', value: 'orange', emoji: { name: '🍊' } },
                    { label: 'Uva', value: 'grape', emoji: { name: '🍇' } },
                    { label: 'Morango', value: 'strawberry', emoji: { name: '🍓' } },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  }
}

function openModal() {
  return {
    type: InteractionResponseType.MODAL,
    data: {
      custom_id: 'create_container_modal',
      title: 'Criar Novo Container',
      components: [
        {
          type: ComponentType.LABEL,
          label: 'Titulo do Container',
          description: 'O titulo que aparecera no topo',
          component: {
            type: ComponentType.TEXT_INPUT,
            custom_id: 'container_title',
            style: 1, // Short
            placeholder: 'Ex: Meu Container',
            required: true,
          },
        },
        {
          type: ComponentType.LABEL,
          label: 'Descricao',
          description: 'Texto que aparecera no corpo do container',
          component: {
            type: ComponentType.TEXT_INPUT,
            custom_id: 'container_description',
            style: 2, // Paragraph
            placeholder: 'Descreva o conteudo do seu container...',
            required: false,
          },
        },
        {
          type: ComponentType.LABEL,
          label: 'Cor (em hexadecimal)',
          component: {
            type: ComponentType.TEXT_INPUT,
            custom_id: 'container_color',
            style: 1,
            placeholder: '5865F2',
            value: '5865F2',
            min_length: 6,
            max_length: 6,
          },
        },
      ],
    },
  }
}

// Handle modal submissions
function handleModalSubmit(interaction: {
  data: {
    custom_id: string
    components: Array<{
      component: { custom_id: string; value?: string }
    }>
  }
}) {
  const modalId = interaction.data.custom_id

  if (modalId === 'create_container_modal') {
    const components = interaction.data.components
    const title = components.find((c) => c.component.custom_id === 'container_title')?.component.value || 'Container'
    const description = components.find((c) => c.component.custom_id === 'container_description')?.component.value || ''
    const colorHex = components.find((c) => c.component.custom_id === 'container_color')?.component.value || '5865F2'
    const color = parseInt(colorHex, 16)

    return {
      type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
      data: {
        flags: MESSAGE_FLAGS.IS_COMPONENTS_V2,
        components: [
          {
            type: ComponentType.CONTAINER,
            accent_color: color,
            components: [
              {
                type: ComponentType.TEXT_DISPLAY,
                content: `# ${title}${description ? `\n${description}` : ''}`,
              },
              {
                type: ComponentType.SEPARATOR,
                divider: true,
              },
              {
                type: ComponentType.TEXT_DISPLAY,
                content: '-# Container criado com sucesso!',
              },
            ],
          },
        ],
      },
    }
  }

  return {
    type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
    data: {
      content: 'Modal enviado com sucesso!',
      flags: 64,
    },
  }
}

export async function POST(request: NextRequest) {
  // Verify the request
  const { isValid, body } = await verifyDiscordRequest(request)

  if (!isValid) {
    return NextResponse.json({ error: 'Invalid request signature' }, { status: 401 })
  }

  const interaction = body as {
    type: number
    data?: {
      name?: string
      custom_id?: string
      values?: string[]
      component_type?: number
      components?: Array<{ component: { custom_id: string; value?: string } }>
    }
    member?: { user: { username: string } }
    user?: { username: string }
  }

  // Handle ping (verification)
  if (interaction.type === InteractionType.PING) {
    return NextResponse.json({ type: InteractionResponseType.PONG })
  }

  // Handle application commands
  if (interaction.type === InteractionType.APPLICATION_COMMAND) {
    const response = handleApplicationCommand(interaction as Parameters<typeof handleApplicationCommand>[0])
    return NextResponse.json(response)
  }

  // Handle message components (buttons, selects)
  if (interaction.type === InteractionType.MESSAGE_COMPONENT) {
    const response = handleMessageComponent(interaction as Parameters<typeof handleMessageComponent>[0])
    return NextResponse.json(response)
  }

  // Handle modal submissions
  if (interaction.type === InteractionType.MODAL_SUBMIT) {
    const response = handleModalSubmit(interaction as Parameters<typeof handleModalSubmit>[0])
    return NextResponse.json(response)
  }

  return NextResponse.json({ error: 'Unknown interaction type' }, { status: 400 })
}
