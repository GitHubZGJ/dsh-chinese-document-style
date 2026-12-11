import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const SKILL_NAME = 'chinese-document-style'
const DESCRIPTION = '撰写、改写或审查中文技术文档，统一标题、文本、段落、数值、标点、文件命名与引用规范。'
const WHEN_TO_USE = '用户要求中文文档规范、中文技术写作、文档润色或格式审查，或处理标题层级、中英文空格、数字单位、中文标点、文档结构和文件命名时使用。'
const SKILL_DIRECTORY_URL = new URL('./skills/chinese-document-style/', import.meta.url)
const SKILL_BODY_URL = new URL('SKILL.md', SKILL_DIRECTORY_URL)

// Keep bundled skills above project/user skills while allowing runtime skills to win.
const BUNDLED_SKILL_RANK = 600

const CANDIDATE = Object.freeze({
  name: SKILL_NAME,
  description: DESCRIPTION,
  whenToUse: WHEN_TO_USE,
  invocation: Object.freeze({ modelInvocable: true, userInvocable: true }),
  source: 'bundled',
  provider: SKILL_NAME,
  rank: BUNDLED_SKILL_RANK,
  locator: SKILL_BODY_URL,
  resourceBase: Object.freeze({
    kind: 'directory',
    path: fileURLToPath(SKILL_DIRECTORY_URL),
  }),
  path: fileURLToPath(SKILL_BODY_URL),
})

function stripFrontmatter(source) {
  return source.replace(/^\uFEFF?---\r?\n[\s\S]*?\r?\n---\r?\n(?:\r?\n)?/, '')
}

export function createProvider() {
  return {
    name: SKILL_NAME,
    list: () => Promise.resolve([{ ...CANDIDATE }]),
    async get(candidate, options = {}) {
      const { rank: _rank, locator: _locator, ...summary } = candidate
      const source = await readFile(SKILL_BODY_URL, { encoding: 'utf8', signal: options.signal })
      return { ...summary, content: stripFrontmatter(source) }
    },
  }
}

export const name = SKILL_NAME
export const inject = ['skills']

export function apply(ctx) {
  ctx.skills.registerProvider(createProvider)
}
