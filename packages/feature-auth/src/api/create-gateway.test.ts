import { deleteApp, getApps } from 'firebase/app'
import { afterEach, describe, expect, it } from 'vitest'

import { createGateway } from './create-gateway'

const complete = {
  VITE_FIREBASE_API_KEY: 'test-api-key',
  VITE_FIREBASE_AUTH_DOMAIN: 'demo-twig.firebaseapp.com',
  VITE_FIREBASE_PROJECT_ID: 'demo-twig',
  VITE_FIREBASE_APP_ID: '1:1:web:1'
}

afterEach(() => Promise.all(getApps().map(deleteApp)))

describe('createGateway', () => {
  it('uses Firebase when it is configured', () => {
    expect(createGateway(complete).isDevelopment).toBe(false)
    expect(getApps()[0]?.options.projectId).toBe('demo-twig')
  })

  it.each([
    ['nothing is set', {}],
    ['the values are empty', { VITE_FIREBASE_API_KEY: '', VITE_FIREBASE_PROJECT_ID: '' }]
  ])('uses the development login when %s', (_name, env) => {
    expect(createGateway(env).isDevelopment).toBe(true)
  })

  it('refuses half a configuration instead of falling back to the fake login', () => {
    expect(() => createGateway({ ...complete, VITE_FIREBASE_APP_ID: '' })).toThrow(
      'VITE_FIREBASE_APP_ID'
    )
  })
})
