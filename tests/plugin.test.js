import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import test from 'node:test'
import { apply, createProvider, inject, name } from '../index.js'

const root = new URL('../', import.meta.url)
const skillRoot = new URL('skills/chinese-document-style/', root)

test('plugin exposes the expected host injection and bundle row', async () => {
  assert.equal(name, 'chinese-document-style')
  assert.deepEqual(inject, ['skills'])

  const manifest = JSON.parse(await readFile(new URL('package.json', root), 'utf8'))
  const patch = await readFile(new URL(manifest.dsh.bundle.patch, root), 'utf8')
  assert.equal(manifest.dsh.bundle.patch, './cordis.patch.yml')
  assert.equal(manifest.engines.node, '>=20.0.0')
  assert.match(patch, /^- insert: <chinese-document-style>\s*$/)

  let registered
  const dispose = () => {}
  const result = apply({
    skills: {
      registerProvider(factory) {
        registered = factory
        return dispose
      },
    },
  })
  assert.equal(registered, createProvider)
  assert.equal(result, undefined)
})

test('provider lists one invocable skill and loads its body', async () => {
  const provider = createProvider()
  const candidates = await provider.list()
  assert.equal(candidates.length, 1)

  const candidate = candidates[0]
  assert.equal(candidate.name, 'chinese-document-style')
  assert.equal(candidate.provider, 'chinese-document-style')
  assert.equal(candidate.source, 'bundled')
  assert.equal(candidate.rank, 600)
  assert.ok(candidate.locator instanceof URL)
  assert.equal(candidate.locator.href, new URL('SKILL.md', skillRoot).href)
  assert.deepEqual(candidate.invocation, { modelInvocable: true, userInvocable: true })
  assert.equal(candidate.resourceBase.kind, 'directory')

  const loaded = await provider.get(candidate)
  assert.equal(loaded.rank, undefined)
  assert.equal(loaded.locator, undefined)
  assert.equal(loaded.name, candidate.name)
  assert.match(loaded.content, /^# 中文技术文档规范/)
  assert.doesNotMatch(loaded.content, /^---/)
  assert.match(loaded.content, /references\/title\.md/)
})

test('provider candidates do not share mutable nested metadata', async () => {
  const provider = createProvider()
  const [first] = await provider.list()

  assert.throws(() => {
    first.invocation.modelInvocable = false
  }, TypeError)

  const [second] = await provider.list()
  assert.equal(second.invocation.modelInvocable, true)
  assert.equal(second.resourceBase.kind, 'directory')
})

test('provider read honors abort signals', async () => {
  const provider = createProvider()
  const [candidate] = await provider.list()
  const controller = new AbortController()
  controller.abort()

  await assert.rejects(provider.get(candidate, { signal: controller.signal }), { name: 'AbortError' })
})

test('plugin detail locales use meta title and description', async () => {
  const zh = JSON.parse(await readFile(new URL('locale/zh-CN.json', root), 'utf8'))
  const en = JSON.parse(await readFile(new URL('locale/en-US.json', root), 'utf8'))

  assert.equal(zh.meta.title, '中文文档规范')
  assert.ok(zh.meta.description.length > 0)
  assert.equal(en.meta.title, 'Chinese document style')
  assert.match(en.meta.description, /^[A-Z].*\.$/)
  assert.equal(zh['<chinese-document-style>'], undefined)
  assert.equal(en['<chinese-document-style>'], undefined)
})

test('skill metadata and all seven references are present', async () => {
  const source = await readFile(new URL('SKILL.md', skillRoot), 'utf8')
  assert.match(source, /^---\r?\nname: chinese-document-style\r?\n/)
  assert.match(source, /\r?\ndescription: "[^"]+"\r?\n/)
  assert.match(source, /\r?\nwhenToUse: "[^"]+"\r?\n/)

  const references = (await readdir(new URL('references/', skillRoot))).filter(name => name.endsWith('.md')).sort()
  assert.deepEqual(references, [
    'marks.md',
    'number.md',
    'paragraph.md',
    'reference.md',
    'structure.md',
    'text.md',
    'title.md',
  ])
})
