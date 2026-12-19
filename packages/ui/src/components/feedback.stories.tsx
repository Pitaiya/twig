import type { Meta, StoryObj } from '@storybook/react-vite'

import { Alert } from './alert'
import { Badge } from './badge'
import { Card, CardTitle } from './card'

const meta = { title: 'Feedback' } satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Criticality: Story = {
  render: () => (
    <div className="flex gap-2">
      {(['neutral', 'success', 'low', 'medium', 'high', 'critical'] as const).map((tone) => (
        <Badge key={tone} tone={tone}>
          {tone}
        </Badge>
      ))}
    </div>
  )
}

export const Messages: Story = {
  render: () => (
    <Card className="flex max-w-md flex-col gap-2">
      <CardTitle>Avisos</CardTitle>
      <Alert>Os dados vêm do último scan.</Alert>
      <Alert tone="success">Salvo.</Alert>
      <Alert tone="warning">Duas dívidas são críticas.</Alert>
      <Alert tone="error">Não foi possível salvar.</Alert>
    </Card>
  )
}
