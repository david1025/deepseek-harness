/**
 * The bundle's substance is its patch: turn off the upstream brand and insert
 * the Zhiping client plugin, which must be a direct dependency.
 */

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { entryListSchema } from '@deepseek-ai/cordis-plugin-include'
import { describe, expect, it } from 'vitest'
import * as yaml from 'js-yaml'

describe('zhiping product bundle', () => {
  it('disables the upstream brand and inserts the Zhiping client plugin', () => {
    const root = fileURLToPath(new URL('..', import.meta.url))
    const manifest = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')) as {
      dependencies?: Record<string, string>
      dsh?: { bundle?: { patch?: string } }
    }
    expect(manifest.dsh?.bundle?.patch).toBe('./cordis.patch.yml')
    expect(manifest.dependencies?.['@deepseek-ai/dsh-client-ui-brand-zhiping']).toBe('workspace:*')
    const parsed = yaml.load(
      readFileSync(resolve(root, manifest.dsh!.bundle!.patch!), 'utf8'),
      { schema: entryListSchema },
    ) as { id?: string; disabled?: boolean; insert?: { id?: string; name?: string }[] }[]
    expect(parsed.find(row => row.id === 'ui-brand-official')?.disabled).toBe(true)
    const inserted = parsed.flatMap(row => row.insert ?? [])
    expect(inserted).toEqual([{
      id: 'ui-brand-zhiping',
      name: '@deepseek-ai/dsh-client-ui-brand-zhiping',
    }])
  })
})
