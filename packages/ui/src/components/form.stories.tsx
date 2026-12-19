import type { Meta, StoryObj } from '@storybook/react-vite'
import { Lock, Mail } from 'lucide-react'

import { useShake } from '../lib/shake'
import { Button } from './button'
import { Card } from './card'
import { Checkbox } from './checkbox'
import { Input, Select, Textarea } from './input'
import { Label } from './label'
import { FieldBubble, Reveal } from './reveal'
import { SeedPattern } from './seed-pattern'

const meta = { title: 'Form' } satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Fields: Story = {
  render: () => (
    <form className="flex max-w-sm flex-col gap-3">
      <Label htmlFor="email">E-mail</Label>
      <Input id="email" type="email" placeholder="voce@empresa.com" />
      <Label htmlFor="notes">Notas</Label>
      <Textarea id="notes" />
      <Label htmlFor="level">Criticidade</Label>
      <Select id="level" defaultValue="medium">
        <option value="low">low</option>
        <option value="medium">medium</option>
      </Select>
      <div className="flex items-center gap-2">
        <Checkbox id="show" defaultChecked />
        <Label htmlFor="show">Mostrar</Label>
      </div>
    </form>
  )
}

export const ShortFields: Story = {
  render: () => (
    <form className="flex max-w-sm flex-col gap-4">
      <Input icon={Mail} type="email" aria-label="E-mail" placeholder="Seu e-mail" />
      <Input icon={Lock} type="password" aria-label="Senha" placeholder="Sua senha" />
      <div>
        <Input
          icon={Mail}
          size="lg"
          type="email"
          aria-label="E-mail com erro"
          aria-invalid
          aria-describedby="email-problem"
          defaultValue="ana@empresa"
        />
        <Reveal open>
          <FieldBubble id="email-problem">
            Esse e-mail não parece completo. Confira e tente de novo.
          </FieldBubble>
        </Reveal>
        <Reveal open={false}>
          <FieldBubble>Fechado: não ocupa espaço.</FieldBubble>
        </Reveal>
      </div>
    </form>
  )
}

export const Invalid: Story = {
  render: () => <Input aria-label="E-mail" aria-invalid defaultValue="errado" />
}

/** A failed attempt shakes the field; the balloon explains. */
export const Shake: Story = {
  render: function Render() {
    const [field, shake] = useShake()
    return (
      <form
        className="flex max-w-sm flex-col gap-3"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          shake()
        }}
      >
        <div ref={field}>
          <Input icon={Mail} size="lg" aria-label="E-mail" placeholder="Seu e-mail" />
        </div>
        <Button type="submit" size="lg">
          Tentar
        </Button>
      </form>
    )
  },
  play: async ({ canvasElement }) => {
    const button = canvasElement.querySelector('button')
    button?.click()
    button?.click()
  }
}

/** The background of screens without work in them, always under a card. */
export const SeedBackground: Story = {
  render: () => (
    <div className="relative grid min-h-80 place-items-center">
      <SeedPattern />
      <Card className="relative w-80">Sementes da pitaya, chapadas e paradas.</Card>
    </div>
  )
}
