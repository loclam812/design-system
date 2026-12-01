// @vitest-environment node
import { ESLint } from 'eslint'
import plugin from './index.mjs'

async function lint(code, filePath) {
  const eslint = new ESLint({ overrideConfigFile: true, overrideConfig: [plugin.configs.recommended], cwd: import.meta.dirname })
  const [result] = await eslint.lintText(code, { filePath })
  return result.messages.map((message) => message.ruleId ?? message.message)
}

describe('configs.recommended with ESLint', () => {
  it('lints JSX in .jsx and .js files with only the documented one-line config', async () => {
    expect(await lint('export const A = () => <button />', 'a.jsx')).toEqual(['design-system/no-raw-element'])
    expect(await lint('export const A = () => <button />', 'a.js')).toEqual(['design-system/no-raw-element'])
  })
})
