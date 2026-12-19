import type { Meta, StoryObj } from '@storybook/react-vite'

import { Button } from './button'
import { Dialog, DialogActions } from './dialog'

const meta = {
  title: 'Dialog',
  component: Dialog,
  args: {
    open: true,
    onOpenChange: () => {},
    title: 'O arquivo mudou',
    description: 'Ele foi alterado no disco desde que você abriu.',
    closeLabel: 'Fechar',
    children: (
      <DialogActions>
        <Button variant="secondary">Cancelar</Button>
        <Button>Entendi</Button>
      </DialogActions>
    )
  }
} satisfies Meta<typeof Dialog>

export default meta
type Story = StoryObj<typeof meta>

export const Open: Story = {}
