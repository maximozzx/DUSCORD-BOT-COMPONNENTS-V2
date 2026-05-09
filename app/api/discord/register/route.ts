import { NextResponse } from 'next/server'

// This endpoint helps register slash commands with Discord
// Run: POST /api/discord/register with your bot token

const DISCORD_API = 'https://discord.com/api/v10'

const commands = [
  {
    name: 'container',
    description: 'Cria um container V2 de exemplo com componentes interativos',
    type: 1, // CHAT_INPUT
  },
  {
    name: 'painel',
    description: 'Abre o painel de controle para gerenciar componentes V2',
    type: 1,
  },
  {
    name: 'componentes',
    description: 'Lista todos os componentes V2 disponiveis no Discord',
    type: 1,
  },
]

export async function POST() {
  const botToken = process.env.DISCORD_BOT_TOKEN
  const applicationId = process.env.DISCORD_APPLICATION_ID

  if (!botToken || !applicationId) {
    return NextResponse.json(
      { error: 'Missing DISCORD_BOT_TOKEN or DISCORD_APPLICATION_ID environment variables' },
      { status: 500 }
    )
  }

  try {
    // Register global commands
    const response = await fetch(
      `${DISCORD_API}/applications/${applicationId}/commands`,
      {
        method: 'PUT',
        headers: {
          'Authorization': `Bot ${botToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(commands),
      }
    )

    if (!response.ok) {
      const error = await response.json()
      return NextResponse.json({ error }, { status: response.status })
    }

    const registeredCommands = await response.json()

    return NextResponse.json({
      success: true,
      message: 'Commands registered successfully',
      commands: registeredCommands,
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to register commands', details: String(error) },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'Discord Bot Commands Registration',
    instructions: [
      '1. Set DISCORD_BOT_TOKEN and DISCORD_APPLICATION_ID in your environment variables',
      '2. Set DISCORD_PUBLIC_KEY for interaction verification',
      '3. POST to this endpoint to register the commands',
      '4. Set your Interactions Endpoint URL in Discord Developer Portal to: /api/discord/interactions',
    ],
    commands: commands.map((c) => ({
      name: c.name,
      description: c.description,
    })),
  })
}
