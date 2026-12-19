import { describe, expect, it } from 'vitest'

import { answer, ApiError } from './answer'

describe('the answer of a call', () => {
  it('gives the data of a success', async () => {
    const response = new Response(null, { status: 200 })
    await expect(answer(Promise.resolve({ data: { ok: true }, response }))).resolves.toEqual({
      ok: true
    })
  })

  it('names the status of a refusal', async () => {
    const response = new Response(null, { status: 409 })
    const error = await answer(Promise.resolve({ response })).catch((caught: unknown) => caught)
    expect(error).toBeInstanceOf(ApiError)
    expect((error as ApiError).status).toBe(409)
  })

  it('tells no answer apart from a refusal', async () => {
    await expect(answer(Promise.resolve({}))).rejects.toThrow(TypeError)
  })
})
