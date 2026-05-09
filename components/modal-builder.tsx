'use client'

import { useState } from 'react'
import {
  ComponentType,
  TextInputStyle,
  createTextInput,
  createLabel,
  createStringSelect,
  type DiscordLabel,
  type DiscordTextInput,
  type DiscordStringSelect,
  type SelectOption,
} from '@/lib/discord-components'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Card, CardContent } from '@/components/ui/card'
import { Trash2, Plus, GripVertical, FileText, List, Type } from 'lucide-react'

interface ModalBuilderProps {
  modalId: string
  setModalId: (id: string) => void
  modalTitle: string
  setModalTitle: (title: string) => void
  labels: DiscordLabel[]
  setLabels: (labels: DiscordLabel[]) => void
}

export function ModalBuilder({
  modalId,
  setModalId,
  modalTitle,
  setModalTitle,
  labels,
  setLabels,
}: ModalBuilderProps) {
  const addTextInput = () => {
    const newLabel = createLabel({
      label: 'Pergunta',
      description: 'Descricao opcional',
      component: createTextInput({
        custom_id: 'input_' + Date.now(),
        style: TextInputStyle.SHORT,
        placeholder: 'Digite aqui...',
      }),
    })
    setLabels([...labels, newLabel])
  }

  const addSelect = () => {
    const newLabel = createLabel({
      label: 'Selecione uma opcao',
      component: createStringSelect({
        custom_id: 'select_' + Date.now(),
        placeholder: 'Escolha...',
        options: [
          { label: 'Opcao 1', value: 'opt_1' },
          { label: 'Opcao 2', value: 'opt_2' },
        ],
      }),
    })
    setLabels([...labels, newLabel])
  }

  const updateLabel = (index: number, updated: DiscordLabel) => {
    const newLabels = [...labels]
    newLabels[index] = updated
    setLabels(newLabels)
  }

  const removeLabel = (index: number) => {
    setLabels(labels.filter((_, i) => i !== index))
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>ID do Modal</Label>
          <Input
            value={modalId}
            onChange={(e) => setModalId(e.target.value)}
            placeholder="modal_feedback"
            maxLength={100}
          />
        </div>
        <div className="space-y-2">
          <Label>Titulo do Modal</Label>
          <Input
            value={modalTitle}
            onChange={(e) => setModalTitle(e.target.value)}
            placeholder="Formulario de Feedback"
            maxLength={45}
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button onClick={addTextInput} variant="outline" size="sm" className="gap-2">
          <Type className="h-4 w-4" />
          Campo de Texto
        </Button>
        <Button onClick={addSelect} variant="outline" size="sm" className="gap-2">
          <List className="h-4 w-4" />
          Select Menu
        </Button>
      </div>

      {labels.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-8 text-center">
            <FileText className="mb-4 h-12 w-12 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              Nenhum campo adicionado ainda.
            </p>
            <p className="text-xs text-muted-foreground">
              Adicione campos de texto ou select menus.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Accordion type="multiple" className="space-y-2">
          {labels.map((label, index) => (
            <LabelEditor
              key={index}
              label={label}
              index={index}
              onUpdate={(updated) => updateLabel(index, updated)}
              onRemove={() => removeLabel(index)}
            />
          ))}
        </Accordion>
      )}
    </div>
  )
}

interface LabelEditorProps {
  label: DiscordLabel
  index: number
  onUpdate: (label: DiscordLabel) => void
  onRemove: () => void
}

function LabelEditor({ label, index, onUpdate, onRemove }: LabelEditorProps) {
  const isTextInput = label.component.type === ComponentType.TEXT_INPUT
  const componentName = isTextInput ? 'Campo de Texto' : 'Select Menu'
  const Icon = isTextInput ? Type : List

  return (
    <AccordionItem value={`item-${index}`} className="rounded-lg border bg-card">
      <AccordionTrigger className="px-4 hover:no-underline">
        <div className="flex items-center gap-3">
          <GripVertical className="h-4 w-4 text-muted-foreground" />
          <Icon className="h-4 w-4" />
          <span className="font-medium">{componentName}</span>
          <span className="text-sm text-muted-foreground">- {label.label}</span>
        </div>
      </AccordionTrigger>
      <AccordionContent className="px-4 pb-4">
        <div className="mb-4 flex justify-end">
          <Button variant="destructive" size="sm" onClick={onRemove}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>

        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Label</Label>
              <Input
                value={label.label}
                onChange={(e) => onUpdate({ ...label, label: e.target.value })}
                placeholder="Pergunta"
                maxLength={45}
              />
            </div>
            <div className="space-y-2">
              <Label>Descricao (opcional)</Label>
              <Input
                value={label.description || ''}
                onChange={(e) => onUpdate({ ...label, description: e.target.value })}
                placeholder="Instrucoes adicionais"
                maxLength={100}
              />
            </div>
          </div>

          {isTextInput ? (
            <TextInputEditor
              input={label.component as DiscordTextInput}
              onUpdate={(updated) => onUpdate({ ...label, component: updated })}
            />
          ) : (
            <ModalSelectEditor
              select={label.component as DiscordStringSelect}
              onUpdate={(updated) => onUpdate({ ...label, component: updated })}
            />
          )}
        </div>
      </AccordionContent>
    </AccordionItem>
  )
}

function TextInputEditor({
  input,
  onUpdate,
}: {
  input: DiscordTextInput
  onUpdate: (input: DiscordTextInput) => void
}) {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Custom ID</Label>
          <Input
            value={input.custom_id}
            onChange={(e) => onUpdate({ ...input, custom_id: e.target.value })}
            placeholder="input_name"
            maxLength={100}
          />
        </div>
        <div className="space-y-2">
          <Label>Estilo</Label>
          <Select
            value={String(input.style)}
            onValueChange={(v) => onUpdate({ ...input, style: Number(v) })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={String(TextInputStyle.SHORT)}>Curto (1 linha)</SelectItem>
              <SelectItem value={String(TextInputStyle.PARAGRAPH)}>
                Paragrafo (multiplas linhas)
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Placeholder</Label>
          <Input
            value={input.placeholder || ''}
            onChange={(e) => onUpdate({ ...input, placeholder: e.target.value })}
            placeholder="Texto de exemplo..."
            maxLength={100}
          />
        </div>
        <div className="space-y-2">
          <Label>Valor Padrao</Label>
          <Input
            value={input.value || ''}
            onChange={(e) => onUpdate({ ...input, value: e.target.value })}
            placeholder="Valor inicial"
            maxLength={4000}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label>Minimo de caracteres</Label>
          <Input
            type="number"
            value={input.min_length || 0}
            onChange={(e) => onUpdate({ ...input, min_length: Number(e.target.value) })}
            min={0}
            max={4000}
          />
        </div>
        <div className="space-y-2">
          <Label>Maximo de caracteres</Label>
          <Input
            type="number"
            value={input.max_length || 4000}
            onChange={(e) => onUpdate({ ...input, max_length: Number(e.target.value) })}
            min={1}
            max={4000}
          />
        </div>
        <div className="flex items-center gap-2 pt-6">
          <Switch
            checked={input.required !== false}
            onCheckedChange={(checked) => onUpdate({ ...input, required: checked })}
          />
          <Label>Obrigatorio</Label>
        </div>
      </div>
    </div>
  )
}

function ModalSelectEditor({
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
      value: `opt_${Date.now()}`,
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
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Custom ID</Label>
          <Input
            value={select.custom_id}
            onChange={(e) => onUpdate({ ...select, custom_id: e.target.value })}
            placeholder="select_choice"
            maxLength={100}
          />
        </div>
        <div className="space-y-2">
          <Label>Placeholder</Label>
          <Input
            value={select.placeholder || ''}
            onChange={(e) => onUpdate({ ...select, placeholder: e.target.value })}
            placeholder="Escolha uma opcao..."
            maxLength={150}
          />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Opcoes ({select.options.length}/25)</Label>
          <Button
            variant="outline"
            size="sm"
            onClick={addOption}
            disabled={select.options.length >= 25}
          >
            <Plus className="mr-1 h-3 w-3" />
            Adicionar
          </Button>
        </div>
        <div className="space-y-2">
          {select.options.map((option, index) => (
            <div key={index} className="flex items-start gap-2 rounded bg-secondary/30 p-2">
              <div className="grid flex-1 gap-2 sm:grid-cols-3">
                <Input
                  value={option.label}
                  onChange={(e) => updateOption(index, { ...option, label: e.target.value })}
                  placeholder="Label"
                  maxLength={100}
                />
                <Input
                  value={option.value}
                  onChange={(e) => updateOption(index, { ...option, value: e.target.value })}
                  placeholder="Value"
                  maxLength={100}
                />
                <Input
                  value={option.description || ''}
                  onChange={(e) =>
                    updateOption(index, { ...option, description: e.target.value })
                  }
                  placeholder="Descricao"
                  maxLength={100}
                />
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeOption(index)}
                disabled={select.options.length <= 1}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// Modal Preview Component
export function ModalPreview({
  modalTitle,
  labels,
}: {
  modalTitle: string
  labels: DiscordLabel[]
}) {
  return (
    <div className="rounded-lg bg-[#313338] p-4">
      <div className="rounded-lg bg-[#2b2d31] shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#3f4147] p-4">
          <h3 className="text-lg font-semibold text-white">
            {modalTitle || 'Titulo do Modal'}
          </h3>
          <button className="text-[#b5bac1] hover:text-white">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="max-h-[400px] space-y-4 overflow-y-auto p-4">
          {labels.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground">
              Adicione campos ao modal
            </p>
          ) : (
            labels.map((label, index) => (
              <div key={index} className="space-y-2">
                <div>
                  <label className="text-xs font-semibold uppercase text-[#b5bac1]">
                    {label.label}
                    {(label.component as DiscordTextInput).required !== false && (
                      <span className="ml-1 text-[#ed4245]">*</span>
                    )}
                  </label>
                  {label.description && (
                    <p className="text-xs text-muted-foreground">{label.description}</p>
                  )}
                </div>
                {label.component.type === ComponentType.TEXT_INPUT ? (
                  <TextInputPreview input={label.component as DiscordTextInput} />
                ) : (
                  <SelectPreview select={label.component as DiscordStringSelect} />
                )}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 border-t border-[#3f4147] p-4">
          <button className="rounded px-4 py-2 text-sm text-white hover:underline">
            Cancelar
          </button>
          <button className="rounded bg-[#5865F2] px-4 py-2 text-sm font-medium text-white hover:bg-[#4752c4]">
            Enviar
          </button>
        </div>
      </div>
    </div>
  )
}

function TextInputPreview({ input }: { input: DiscordTextInput }) {
  const isMultiline = input.style === TextInputStyle.PARAGRAPH

  if (isMultiline) {
    return (
      <textarea
        className="w-full resize-none rounded bg-[#1e1f22] p-2 text-sm text-[#dcddde] placeholder:text-[#4e5058] focus:outline-none focus:ring-2 focus:ring-[#5865F2]"
        placeholder={input.placeholder || ''}
        defaultValue={input.value || ''}
        rows={4}
      />
    )
  }

  return (
    <input
      type="text"
      className="w-full rounded bg-[#1e1f22] p-2 text-sm text-[#dcddde] placeholder:text-[#4e5058] focus:outline-none focus:ring-2 focus:ring-[#5865F2]"
      placeholder={input.placeholder || ''}
      defaultValue={input.value || ''}
    />
  )
}

function SelectPreview({ select }: { select: DiscordStringSelect }) {
  return (
    <div className="w-full rounded bg-[#1e1f22] p-2 text-sm text-[#b5bac1]">
      {select.placeholder || 'Selecione...'}
      <svg
        className="float-right h-4 w-4"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
    </div>
  )
}
