// Generates the clients from the OpenAPI files of the private `contracts`
// repository. Nothing generated is committed.
import { existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { createClient } from '@hey-api/openapi-ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
// CI checks the repository out and says where; locally it is cloned beside twig.
const contracts = resolve(process.env.CONTRACTS_DIR || join(root, '../../../contracts'))

/** Each service and the folder its client goes to. */
const services = {
  'ms-provider': 'provider',
  'ms-debt-manager': 'debts',
  'ms-integrations': 'integrations',
  'ms-context-manager': 'context'
}

const inputs = Object.keys(services).map((service) => join(contracts, `openapi/${service}.yaml`))
const missing = inputs.filter((input) => !existsSync(input))
if (missing.length > 0) {
  console.error(
    `Contract not found: ${missing.join(', ')}\n` +
      'Clone Pitaiya/contracts beside twig, or set CONTRACTS_DIR to its clone.'
  )
  process.exit(1)
}

for (const [index, folder] of Object.values(services).entries()) {
  await createClient({
    input: inputs[index],
    output: join(root, 'src/generated', folder),
    plugins: ['@hey-api/client-fetch', '@hey-api/typescript', '@hey-api/sdk']
  })
}
