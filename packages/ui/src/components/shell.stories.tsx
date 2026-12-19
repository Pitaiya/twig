import type { Meta, StoryObj } from '@storybook/react-vite'
import { ChevronsUpDown, ClipboardCheck, Code, ListTodo, Package, Plug } from 'lucide-react'

import { AppShell, DevNotice } from './app-shell'
import { Count } from './badge'
import { Choice, ChoiceGroup, IconTile } from './choice'
import { Avatar } from './content'
import { hiddenInRail, navigationLabel, navigationLink, sidebarButton } from './shell-classes'

const meta = { title: 'Shell' } satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Pages: Story = {
  render: () => (
    <AppShell
      title="Pitaiya"
      menuLabel="Abrir navegação"
      top={
        <button type="button" className={sidebarButton}>
          <Avatar name="Pitaiya" />
          <span className={`min-w-0 flex-1 ${hiddenInRail}`}>
            <span className="block truncate text-label font-extrabold">Pitaiya</span>
            <span className="block text-caption text-muted-foreground">Organização</span>
          </span>
          <ChevronsUpDown aria-hidden strokeWidth={2.25} className={`size-4 ${hiddenInRail}`} />
        </button>
      }
      navigation={
        <>
          <a
            href="#debts"
            className={navigationLink}
            data-tip="Débitos técnicos"
            aria-current="page"
          >
            <ListTodo strokeWidth={2.25} aria-hidden />
            <span className={navigationLabel}>Débitos técnicos</span>
            <Count className={hiddenInRail}>18</Count>
          </a>
          <a href="#integrations" className={navigationLink} data-tip="Integrações">
            <Plug strokeWidth={2.25} aria-hidden />
            <span className={navigationLabel}>Integrações</span>
          </a>
        </>
      }
      footer={<DevNotice>Dados de demonstração: nenhuma API configurada.</DevNotice>}
    >
      <h1 className="p-8 text-heading font-extrabold">Débitos técnicos</h1>
    </AppShell>
  )
}

export const Legacy: Story = {
  render: () => (
    <AppShell name="Twig" footer={<span>Ações</span>}>
      <h1 className="p-8 text-heading font-extrabold">Notas</h1>
    </AppShell>
  )
}

export const Choices: Story = {
  render: () => (
    <div className="grid max-w-xl gap-6 p-6">
      <ChoiceGroup legend="Tipo">
        <Choice
          name="kind"
          value="code"
          defaultChecked
          icon={Code}
          title="Código"
          description="Está no código de um serviço"
        />
        <Choice
          name="kind"
          value="product"
          icon={Package}
          title="Produto"
          description="Fora do código"
        />
        <Choice
          name="kind"
          value="assessment"
          icon={ClipboardCheck}
          title="Avaliação"
          soon="Em breve"
        />
      </ChoiceGroup>
      <ChoiceGroup legend="Tema" columns={2}>
        <Choice name="theme" value="dark" defaultChecked title="Escuro" />
        <Choice name="theme" value="light" title="Claro" disabled />
      </ChoiceGroup>
      <IconTile icon={Code} label="Código" />
    </div>
  )
}
