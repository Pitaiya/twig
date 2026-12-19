import type { Meta, StoryObj } from '@storybook/react-vite'
import { Check, CloudAlert, ExternalLink, Sprout } from 'lucide-react'
import { useState } from 'react'

import { Badge, Count } from './badge'
import { Button } from './button'
import { Card, CardTitle } from './card'
import { Avatar, Code, Kbd, Separator, Skeleton } from './content'
import { EmptyState } from './empty-state'
import { ListRow } from './list-row'
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from './menu'
import { Progress } from './progress'
import { Switch } from './switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs'
import { Toast, ToastProvider } from './toast'
import { Tooltip, TooltipProvider } from './tooltip'

const meta = { title: 'Display' } satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const actions = (
  <>
    <Button variant="ghost" size="icon-sm" aria-label="Abrir no GitHub">
      <ExternalLink strokeWidth={2.25} aria-hidden />
    </Button>
    <Button variant="ghost" size="sm">
      <Check strokeWidth={2.25} aria-hidden />
      Resolver
    </Button>
  </>
)

export const DebtList: Story = {
  render: () => (
    <div className="flex max-w-3xl flex-col gap-2">
      <ListRow
        title="SQL montado com concatenação de string"
        meta={
          <>
            <span className="font-mono">src/repositories/user.ts:42</span> · Ana Lima · aberta há 3
            dias
          </>
        }
        badge={<Badge tone="critical">Crítica</Badge>}
        actions={actions}
      />
      <ListRow
        selected
        title="Timeout fixo no cliente HTTP"
        meta={<span className="font-mono">src/lib/http/client.ts:118</span>}
        badge={<Badge tone="high">Alta</Badge>}
        actions={actions}
      />
      <ListRow
        compact
        title="Remover dependência do moment.js"
        meta={<span className="font-mono">package.json</span>}
        badge={<Badge tone="low">Baixa</Badge>}
      />
    </div>
  )
}

export const Navigation: Story = {
  render: () => (
    <Tabs defaultValue="open">
      <TabsList aria-label="Situação">
        <TabsTrigger value="open">
          Abertas <Count>18</Count>
        </TabsTrigger>
        <TabsTrigger value="resolved">
          Resolvidas <Count>12</Count>
        </TabsTrigger>
        <TabsTrigger value="all">Todas</TabsTrigger>
      </TabsList>
      <TabsContent value="open">18 dívidas abertas.</TabsContent>
      <TabsContent value="resolved">12 dívidas resolvidas.</TabsContent>
      <TabsContent value="all">30 dívidas.</TabsContent>
    </Tabs>
  )
}

export const ProgressCard: Story = {
  render: () => (
    <Card className="flex max-w-md flex-col gap-3">
      <div className="flex items-baseline justify-between">
        <CardTitle>12 de 30 dívidas resolvidas</CardTitle>
        <span className="text-body-sm text-muted-foreground">40%</span>
      </div>
      <Progress value={40} aria-label="Dívidas resolvidas" />
    </Card>
  )
}

export const Controls: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <label className="flex items-center gap-3 text-body">
        <Switch defaultChecked /> Avisar quando surgir dívida crítica
      </label>
      <label className="flex items-center gap-3 text-body">
        <Switch /> Mostrar resolvidas
      </label>
      <Menu defaultOpen modal={false}>
        <MenuTrigger asChild>
          <Button variant="secondary" className="self-start">
            Ordenar
          </Button>
        </MenuTrigger>
        <MenuContent>
          <MenuItem>Mais críticas</MenuItem>
          <MenuItem>Mais antigas</MenuItem>
          <MenuSeparator />
          <MenuItem disabled>Por autor</MenuItem>
        </MenuContent>
      </Menu>
    </div>
  )
}

export const Content: Story = {
  render: () => (
    <TooltipProvider>
      <div className="flex max-w-md flex-col gap-4 text-body">
        <p>
          Troque <Code>moment()</Code> por <Code>Temporal.Now</Code>. Busque com <Kbd>Ctrl</Kbd>{' '}
          <Kbd>K</Kbd>.
        </p>
        <Separator />
        <div className="flex items-center gap-2">
          <Avatar name="Ana Lima" />
          <Avatar name="Bruno Reis" compact />
          <Tooltip content="Abrir no GitHub" shortcut={<Kbd>G</Kbd>}>
            <Button variant="ghost" size="icon-sm" aria-label="Abrir no GitHub">
              <ExternalLink strokeWidth={2.25} aria-hidden />
            </Button>
          </Tooltip>
        </div>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      </div>
    </TooltipProvider>
  )
}

export const Empty: Story = {
  render: () => (
    <EmptyState
      icon={Sprout}
      title="Nada por aqui."
      description="Seu código agradece. Quando achar algo para melhorar, registre aqui para não esquecer."
      action={<Button>Registrar dívida</Button>}
    />
  )
}

export const Failed: Story = {
  render: () => (
    <EmptyState
      framed
      size="section"
      tone="danger"
      role="alert"
      icon={CloudAlert}
      title="Não conseguimos carregar seus débitos"
      description="O problema é do nosso lado. Tente de novo em alguns instantes."
      action={<Button variant="secondary">Tentar de novo</Button>}
    />
  )
}

function ToastDemo() {
  const [open, setOpen] = useState(true)
  return (
    <ToastProvider>
      <Toast open={open} onOpenChange={setOpen} tone="success" closeLabel="Fechar">
        Dívida resolvida. Seu código agradece!
      </Toast>
    </ToastProvider>
  )
}

export const Notification: Story = { render: () => <ToastDemo /> }
