import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, expect, it } from 'vitest'
import { BUNDLED_PLUGINS, bundledPluginSpec, defaultBundledPluginsDir, seedBundledPlugins } from '../src/bundled-plugins.ts'
import { createPluginProfile } from '../src/project-manager.ts'

const roots: string[] = []
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
})

function profileDir(): string {
  const root = mkdtempSync(join(tmpdir(), 'dsh-bundled-plugins-'))
  roots.push(root)
  return join(root, 'profile')
}

it('unpacks the shipped plugins once and leaves a replaced or removed copy alone', () => {
  const dir = profileDir()
  createPluginProfile(dir)
  const manifestPath = join(dir, 'package.json')
  const read = () => JSON.parse(readFileSync(manifestPath, 'utf8')) as {
    dependencies: Record<string, string>
    dsh: { profile: { bundles: string[] } }
  }
  const first = read()
  expect(Object.keys(first.dependencies)).toEqual(BUNDLED_PLUGINS.map(plugin => plugin.name))
  for (const plugin of BUNDLED_PLUGINS) {
    expect(first.dependencies[plugin.name]).toBe(bundledPluginSpec(plugin.name))
    expect(first.dsh.profile.bundles).toContain(plugin.name)
    expect(existsSync(join(dir, 'node_modules', plugin.name, 'package.json'))).toBe(true)
  }
  expect(existsSync(join(dir, 'node_modules', 'xlsx', 'package.json'))).toBe(true)
  const stable = readFileSync(manifestPath, 'utf8')
  seedBundledPlugins(dir, defaultBundledPluginsDir())
  expect(readFileSync(manifestPath, 'utf8')).toBe(stable)

  const replaced = read()
  replaced.dependencies['dsh-lhzp-business'] = 'file:/tmp/dsh-lhzp-business-next'
  replaced.dsh.profile.bundles = replaced.dsh.profile.bundles.filter(name => name !== 'dsh-lhzp-auth')
  delete replaced.dependencies['dsh-lhzp-auth']
  writeFileSync(manifestPath, `${JSON.stringify(replaced, undefined, 2)}\n`)
  seedBundledPlugins(dir, defaultBundledPluginsDir())
  const after = read()
  expect(after.dependencies['dsh-lhzp-business']).toBe('file:/tmp/dsh-lhzp-business-next')
  expect(after.dependencies['dsh-lhzp-auth']).toBeUndefined()
  expect(after.dsh.profile.bundles).not.toContain('dsh-lhzp-auth')
})

it('does nothing when the shipped tarball directory is absent', () => {
  const dir = profileDir()
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'package.json'), `${JSON.stringify({
    dependencies: {},
    dsh: { profile: { bundles: ['@deepseek-ai/dsh-web-app'] } },
  }, undefined, 2)}\n`)
  seedBundledPlugins(dir, join(dir, 'missing-plugins'))
  expect(JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'))).toMatchObject({ dependencies: {} })
})
