/**
 * The bundle's substance is its patch: turn off the upstream brand and insert
 * the Zhiping client plugin, which must be a direct dependency.
 */

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseEntryYaml } from '@deepseek-ai/cordis-plugin-include'
import { describe, expect, it } from 'vitest'

describe('zhiping product bundle', () => {
  it('disables the upstream brand and inserts the Zhiping client plugin', () => {
    const root = fileURLToPath(new URL('..', import.meta.url))
    const manifest = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')) as {
      dependencies?: Record<string, string>
      dsh?: { bundle?: { patch?: string } }
    }
    const patch = manifest.dsh?.bundle?.patch
    expect(patch).toBe('./cordis.patch.yml')
    expect(manifest.dependencies?.['@deepseek-ai/dsh-client-ui-brand-zhiping']).toBe('workspace:*')
    if (patch === undefined) return
    const parsed = parseEntryYaml(
      readFileSync(resolve(root, patch), 'utf8'),
    ) as { id?: string; disabled?: boolean; insert?: { id?: string; name?: string }[] }[]
    expect(parsed.find(row => row.id === 'ui-brand-official')?.disabled).toBe(true)
    const inserted = parsed.flatMap(row => row.insert ?? [])
    expect(inserted).toEqual([{
      id: 'ui-brand-zhiping',
      name: '@deepseek-ai/dsh-client-ui-brand-zhiping',
    }])
  })
})
