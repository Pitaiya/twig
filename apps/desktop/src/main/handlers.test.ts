import { describe, expect, it, vi } from 'vitest'

import { channels } from '../shared/api'
import { createHandlers } from './handlers'
import type { Workspace } from './workspace/workspace'

function setup(picked: string | null = 'C:/repo') {
  const workspace = {
    snapshot: vi.fn(async () => 'snapshot'),
    add: vi.fn(async () => 'added'),
    remove: vi.fn(async () => 'removed'),
    read: vi.fn(async () => 'content'),
    save: vi.fn(async () => 'saved')
  }
  const handlers = createHandlers(workspace as unknown as Workspace, async () => picked)
  return { workspace, handlers }
}

describe('createHandlers', () => {
  it('serves each named operation', async () => {
    const { handlers, workspace } = setup()
    await expect(handlers[channels.getWorkspace]()).resolves.toBe('snapshot')
    await expect(handlers[channels.addRepository]()).resolves.toBe('added')
    await expect(handlers[channels.removeRepository]('abc123')).resolves.toBe('removed')
    await expect(handlers[channels.readDocument]('pay:overview')).resolves.toBe('content')
    expect(workspace.add).toHaveBeenCalledWith('C:/repo')
  })

  it('saves a document it is given in full', async () => {
    const { handlers, workspace } = setup()
    const request = { id: 'pay:overview', version: 'a'.repeat(64), body: '# New\n' }
    await expect(handlers[channels.saveDocument](request)).resolves.toBe('saved')
    expect(workspace.save).toHaveBeenCalledWith(request)
  })

  it.each([
    ['nothing', undefined],
    ['a path', { id: '../x', version: 'a'.repeat(64), body: '' }],
    ['no version', { id: 'pay:overview', body: '' }],
    ['a body that is not text', { id: 'pay:overview', version: 'a'.repeat(64), body: 3 }],
    ['more than it asked', { id: 'pay:overview', version: 'a'.repeat(64), body: '', header: 'x' }],
    ['a huge body', { id: 'pay:overview', version: 'a'.repeat(64), body: 'x'.repeat(2 ** 20 + 1) }]
  ])('does not save %s', async (_name, argument) => {
    const { handlers, workspace } = setup()
    await expect(handlers[channels.saveDocument](argument)).rejects.toThrow()
    expect(workspace.save).not.toHaveBeenCalled()
  })

  it('adds nothing when the folder dialog is cancelled', async () => {
    const { handlers, workspace } = setup(null)
    await expect(handlers[channels.addRepository]()).resolves.toBe('snapshot')
    expect(workspace.add).not.toHaveBeenCalled()
  })

  it('takes no folder from the window', async () => {
    const { handlers, workspace } = setup()
    await handlers[channels.addRepository]('C:/Windows')
    expect(workspace.add).toHaveBeenCalledWith('C:/repo')
  })

  it.each([
    [channels.removeRepository, 3],
    [channels.removeRepository, '../x'],
    [channels.readDocument, undefined],
    [channels.readDocument, 'C:/Windows/win.ini']
  ])('refuses %s with %s', async (channel, argument) => {
    const { handlers, workspace } = setup()
    await expect(handlers[channel](argument)).rejects.toThrow()
    expect(workspace.remove).not.toHaveBeenCalled()
    expect(workspace.read).not.toHaveBeenCalled()
  })
})
