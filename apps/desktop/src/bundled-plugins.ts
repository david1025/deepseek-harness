/**
 * Ship the Zhiping business plugins inside Desktop and install them into the
 * profile once. They stay profile dependencies, so the plugin page can replace
 * one later by entering another absolute directory or .tgz path.
 */

import { execFileSync } from 'node:child_process'
import {
  cpSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir, homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

/** Plugins unpacked into a new Desktop profile, in load order. */
export const BUNDLED_PLUGINS = [
  { name: 'dsh-lhzp-auth', version: '0.1.19', file: 'dsh-lhzp-auth-0.1.19.tgz' },
  { name: 'dsh-lhzp-message', version: '0.1.3', file: 'dsh-lhzp-message-0.1.3.tgz' },
  { name: 'dsh-lhzp-workflow', version: '0.7.9', file: 'dsh-lhzp-workflow-0.7.9.tgz' },
  { name: 'dsh-lhzp-studio', version: '0.1.18', file: 'dsh-lhzp-studio-0.1.18.tgz' },
  { name: 'dsh-lhzp-business', version: '0.1.202', file: 'dsh-lhzp-business-0.1.202.tgz' },
] as const

const XLSX_FILE = 'xlsx-0.18.5.tgz'
const XLSX_VERSION = '0.18.5'
const SEED_FILE = 'bundled-plugin-seed.json'
const PRODUCT_BUNDLE = '@deepseek-ai/dsh-zhiping-product'

interface ProfileManifest {
  dependencies?: Record<string, string>
  dsh?: { profile?: { bundles?: string[] } }
}

/** Directory of shipped tarballs next to the Desktop sources. Packaged builds pass their own directory. */
export function defaultBundledPluginsDir(): string {
  return fileURLToPath(new URL('../resources/bundled-plugins', import.meta.url))
}

/**
 * Install any shipped plugin the profile has never received.
 * A plugin the person removed, or replaced with another path, is left alone.
 * @param profileDir - Desktop profile directory.
 * @param pluginsDir - Directory of the shipped `.tgz` files.
 */
export function seedBundledPlugins(profileDir: string, pluginsDir: string): void {
  if (!existsSync(pluginsDir)) return
  const manifestPath = join(profileDir, 'package.json')
  if (!existsSync(manifestPath)) return
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as ProfileManifest
  const bundles = manifest.dsh?.profile?.bundles
  if (bundles === undefined) return
  let dirty = false
  if (manifest.dependencies === undefined) {
    manifest.dependencies = {}
    dirty = true
  }
  const markerPath = join(profileDir, SEED_FILE)
  const seeded = readSeeded(markerPath)
  const newly: string[] = []
  for (const plugin of BUNDLED_PLUGINS) {
    const spec = manifest.dependencies[plugin.name]
    if (typeof spec === 'string') {
      restoreOwnedCopy(profileDir, pluginsDir, plugin, spec)
      seeded.add(plugin.name)
      continue
    }
    if (seeded.has(plugin.name)) continue
    installBundledPlugin(profileDir, pluginsDir, plugin)
    manifest.dependencies[plugin.name] = `file:./vendor/${plugin.name}`
    newly.push(plugin.name)
    seeded.add(plugin.name)
    dirty = true
  }
  if (typeof manifest.dependencies['dsh-lhzp-business'] === 'string') ensureXlsx(profileDir, pluginsDir)
  const profile = manifest.dsh?.profile
  if (newly.length > 0 && profile !== undefined) {
    profile.bundles = insertAfterProduct(bundles, newly)
    dirty = true
  }
  if (dirty) writeFileSync(manifestPath, `${JSON.stringify(manifest, undefined, 2)}\n`)
  writeSeeded(markerPath, seeded)
}

/** The spec recorded for a shipped copy. */
export function bundledPluginSpec(name: string): string {
  return `file:./vendor/${name}`
}

function insertAfterProduct(bundles: readonly string[], names: readonly string[]): string[] {
  const next = [...bundles]
  const product = next.indexOf(PRODUCT_BUNDLE)
  let cursor = product === -1 ? next.length : product + 1
  for (const name of names) {
    if (next.includes(name)) {
      cursor = Math.max(cursor, next.indexOf(name) + 1)
      continue
    }
    next.splice(cursor, 0, name)
    cursor += 1
  }
  return next
}

function installBundledPlugin(
  profileDir: string,
  pluginsDir: string,
  plugin: (typeof BUNDLED_PLUGINS)[number],
): void {
  const destination = join(profileDir, 'vendor', plugin.name)
  extractNpmTarball(join(pluginsDir, plugin.file), destination, plugin.name, plugin.version)
  linkPackage(profileDir, plugin.name, destination)
}

function restoreOwnedCopy(
  profileDir: string,
  pluginsDir: string,
  plugin: (typeof BUNDLED_PLUGINS)[number],
  spec: string,
): void {
  const owned = join(profileDir, 'vendor', plugin.name)
  const recorded = resolvedFileSpec(spec, profileDir)
  if (recorded === undefined) return
  let same = false
  try { same = realpathSync(recorded) === realpathSync(owned) }
  catch { same = resolve(recorded) === resolve(owned) }
  if (!same) return
  if (readVersion(owned) !== plugin.version) {
    extractNpmTarball(join(pluginsDir, plugin.file), owned, plugin.name, plugin.version)
  }
  linkPackage(profileDir, plugin.name, owned)
}

function ensureXlsx(profileDir: string, pluginsDir: string): void {
  const destination = join(profileDir, 'vendor', 'xlsx')
  if (readVersion(destination) !== XLSX_VERSION) {
    extractNpmTarball(join(pluginsDir, XLSX_FILE), destination, 'xlsx', XLSX_VERSION)
  }
  const installed = join(profileDir, 'node_modules', 'xlsx')
  if (existsSync(installed)) {
    try {
      if (realpathSync(installed) === realpathSync(destination)) return
    } catch { /* replace a broken link below */ }
    return
  }
  linkPackage(profileDir, 'xlsx', destination)
}

function linkPackage(profileDir: string, name: string, target: string): void {
  const link = join(profileDir, 'node_modules', name)
  mkdirSync(dirname(link), { recursive: true })
  if (existsSync(link)) {
    try {
      if (realpathSync(link) === realpathSync(target)) return
    } catch { /* replace a broken link */ }
    rmSync(link, { recursive: true, force: true })
  }
  symlinkSync(target, link, process.platform === 'win32' ? 'junction' : 'dir')
}

function extractNpmTarball(tarball: string, destination: string, name: string, version: string): void {
  if (!existsSync(tarball)) throw new Error(`bundled plugins: missing ${tarball}`)
  const staging = mkdtempSync(join(tmpdir(), 'dsh-bundled-plugin-'))
  try {
    const packed = join(staging, 'archive.tgz')
    copyFileSync(tarball, packed)
    execFileSync('tar', ['-xzf', packed, '-C', staging], { stdio: 'pipe' })
    const extracted = join(staging, 'package')
    const actualName = readName(extracted)
    const actualVersion = readVersion(extracted)
    if (actualName !== name || actualVersion !== version) {
      throw new Error(`bundled plugins: ${tarball} is ${actualName}@${actualVersion}, expected ${name}@${version}`)
    }
    rmSync(destination, { recursive: true, force: true })
    mkdirSync(dirname(destination), { recursive: true })
    cpSync(extracted, destination, { recursive: true })
  } finally {
    rmSync(staging, { recursive: true, force: true })
  }
}

function readName(dir: string): string | undefined {
  const manifest = readPackage(dir)
  return typeof manifest?.name === 'string' ? manifest.name : undefined
}

function readVersion(dir: string): string | undefined {
  const manifest = readPackage(dir)
  return typeof manifest?.version === 'string' ? manifest.version : undefined
}

function readPackage(dir: string): { name?: string; version?: string } | undefined {
  try {
    return JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')) as { name?: string; version?: string }
  } catch {
    return undefined
  }
}

function resolvedFileSpec(spec: string, profileDir: string): string | undefined {
  const local = /^(?:file|link):(.*)$/s.exec(spec)
  if (local === null) return undefined
  const path = (local[1] as string).replace(/^~(?=$|[\\/])/, () => homedir())
  return resolve(profileDir, path)
}

function readSeeded(path: string): Set<string> {
  if (!existsSync(path)) return new Set()
  try {
    const parsed = JSON.parse(readFileSync(path, 'utf8')) as { seeded?: unknown }
    if (!Array.isArray(parsed.seeded)) return new Set()
    return new Set(parsed.seeded.filter((name): name is string => typeof name === 'string'))
  } catch {
    return new Set()
  }
}

function writeSeeded(path: string, seeded: ReadonlySet<string>): void {
  const next = `${JSON.stringify({ seeded: [...seeded].sort() }, undefined, 2)}\n`
  if (existsSync(path) && readFileSync(path, 'utf8') === next) return
  writeFileSync(path, next)
}
