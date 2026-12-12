import type { Meta, StoryObj } from '@storybook/react-vite'
import { Plus, Trash2 } from 'lucide-react'

import { BrandIcon } from './brand-icon'
import { Button } from './button'

const meta = {
  title: 'Button',
  component: Button,
  args: { children: 'Salvar' }
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Primary: Story = {}
export const Secondary: Story = { args: { variant: 'secondary' } }
export const Ghost: Story = { args: { variant: 'ghost' } }
export const Danger: Story = { args: { variant: 'danger', children: 'Apagar' } }
export const Disabled: Story = { args: { disabled: true } }
export const Loading: Story = { args: { loading: true, children: 'Salvando' } }
export const WithIcon: Story = {
  args: {
    children: (
      <>
        <Plus strokeWidth={2.25} aria-hidden />
        Registrar dívida
      </>
    )
  }
}
export const Providers: Story = {
  render: () => (
    <div className="grid max-w-sm gap-3">
      <Button variant="secondary">
        <BrandIcon brand="github" />
        Entrar com GitHub
      </Button>
      <Button variant="secondary">
        <BrandIcon brand="google" />
        Entrar com Google
      </Button>
    </div>
  )
}
export const Compact: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <Button size="sm">Nova dívida</Button>
      <Button size="sm" variant="secondary">
        Filtrar
      </Button>
      <Button size="sm" variant="ghost">
        Editar
      </Button>
      <Button size="icon-sm" variant="ghost" aria-label="Apagar">
        <Trash2 strokeWidth={2.25} aria-hidden />
      </Button>
    </div>
  )
}
export const Link: Story = {
  args: { asChild: true, children: <a href="#destino">Abrir</a> }
}
