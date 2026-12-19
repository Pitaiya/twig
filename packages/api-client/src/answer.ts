/** An answer of one of the APIs that is not a success. */
export class ApiError extends Error {
  constructor(readonly status: number) {
    super(`The API answered ${status}`)
    this.name = 'ApiError'
  }
}

/** The data of a generated call, or an error that says why there is none. */
export async function answer<T>(call: Promise<{ data?: T; response?: Response }>): Promise<T> {
  const { data, response } = await call
  // Without a response there was no answer at all.
  if (!response) throw new TypeError('The API did not answer')
  if (!response.ok) throw new ApiError(response.status)
  return data as T
}
