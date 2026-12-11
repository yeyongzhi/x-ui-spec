#!/usr/bin/env node
/**
 * spec.json 校验脚本
 * 用法：node scripts/validate-specs.mjs
 * 校验 series/<系列>/<组件>/spec.json 的必填字段、类型、枚举合法性、
 * acceptance id 连续性、XProps 边界声明存在性。字段字典见 conventions/spec-format.md。
 */
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SERIES_DIR = join(ROOT, 'series')

const SERIES = ['pc', 'mobile', 'map']
const TIERS = ['P0', 'P1']
const PROP_TYPES = ['string', 'number', 'boolean', 'enum', 'object', 'array', 'function', 'union']
const SENTINELS = ['$undefined', '$global.componentSize']

const errors = []
const err = (file, msg) => errors.push(`${file}: ${msg}`)

const isPlainObject = v => typeof v === 'object' && v !== null && !Array.isArray(v)

function validateProp(file, p, i) {
  const at = `${file} props[${i}]`
  if (!isPlainObject(p)) return err(file, `props[${i}] 不是对象`)
  if (typeof p.name !== 'string' || !p.name) err(at, '缺少 name')
  if (!PROP_TYPES.includes(p.type)) err(at, `type 非法: ${p.type}`)
  if (typeof p.required !== 'boolean') err(at, 'required 必须是 boolean')
  if (!('default' in p)) err(at, '缺少 default（无默认用 null，未传 undefined 用 "$undefined"）')
  if (typeof p.semantic !== 'string' || !p.semantic) err(at, '缺少 semantic')
  if (p.type === 'enum') {
    if (!Array.isArray(p.values) || p.values.length === 0 || p.values.some(v => typeof v !== 'string'))
      err(at, 'enum 必须提供非空 string[] values')
    else if (p.default !== null && !SENTINELS.includes(p.default) && !p.values.includes(p.default))
      err(at, `default "${p.default}" 不在 values 中`)
  }
  if (p.type === 'array' && (!isPlainObject(p.of) || !PROP_TYPES.includes(p.of.type)))
    err(at, 'array 必须提供 of.type（元素类型）')
  if (p.type === 'union') {
    if (!isPlainObject(p.of) || !Array.isArray(p.of.types) || p.of.types.length < 2)
      err(at, 'union 必须提供 of.types（至少 2 个成员）')
    else if (p.of.types.some(t => t !== 'null' && !PROP_TYPES.includes(t)))
      err(at, `of.types 含非法类型: ${p.of.types}`)
  }
  if (p.escapeHatch === true) {
    if (p.name !== 'XProps') err(at, 'escapeHatch 只允许用于 XProps')
    if (p.type !== 'object') err(at, 'XProps 必须是 object 类型')
  }
  if (p.model === true && typeof p.model !== 'boolean') err(at, 'model 必须是 boolean')
}

function validateSpec(file, spec, dirName) {
  if (!isPlainObject(spec)) return err(file, '不是 JSON 对象')
  if (spec.name !== dirName) err(file, `name "${spec.name}" 与目录名 "${dirName}" 不一致`)
  if (typeof spec.name !== 'string' || !/^X[A-Z]/.test(spec.name)) err(file, 'name 须为 X 前缀 PascalCase')
  if (!SERIES.includes(spec.series)) err(file, `series 非法: ${spec.series}`)
  if (!TIERS.includes(spec.tier)) err(file, `tier 非法: ${spec.tier}`)
  for (const k of ['description', 'reference'])
    if (typeof spec[k] !== 'string' || !spec[k]) err(file, `缺少 ${k}`)

  if (!Array.isArray(spec.props)) err(file, 'props 必须是数组')
  else {
    spec.props.forEach((p, i) => validateProp(file, p, i))
    const names = spec.props.map(p => p?.name)
    if (new Set(names).size !== names.length) err(file, 'props 存在重名')
    if (!names.includes('XProps')) err(file, '缺少 XProps 逃生舱 prop')
  }

  if (!Array.isArray(spec.events)) err(file, 'events 必须是数组')
  else spec.events.forEach((e, i) => {
    if (typeof e?.name !== 'string' || !e.name) err(file, `events[${i}] 缺少 name`)
    if (typeof e?.payload !== 'string' || !e.payload) err(file, `events[${i}] 缺少 payload`)
  })

  if (!Array.isArray(spec.slots)) err(file, 'slots 必须是数组')
  else spec.slots.forEach((s, i) => {
    if (typeof s?.name !== 'string' || !s.name) err(file, `slots[${i}] 缺少 name`)
    if (typeof s?.semantic !== 'string' || !s.semantic) err(file, `slots[${i}] 缺少 semantic`)
    if (s?.scopedProps !== undefined && (!Array.isArray(s.scopedProps) || s.scopedProps.some(x => typeof x !== 'string')))
      err(file, `slots[${i}].scopedProps 必须是 string[]`)
  })

  for (const k of ['behaviors', 'boundaries']) {
    if (!Array.isArray(spec[k]) || spec[k].length === 0 || spec[k].some(x => typeof x !== 'string' || !x))
      err(file, `${k} 必须是非空 string[]`)
  }
  if (Array.isArray(spec.boundaries) && !spec.boundaries.some(b => b.includes('XProps') && b.includes('跨库')))
    err(file, 'boundaries 必须包含 XProps 跨库不一致声明')

  if (!Array.isArray(spec.acceptance) || spec.acceptance.length === 0)
    err(file, 'acceptance 必须是非空数组')
  else spec.acceptance.forEach((a, i) => {
    if (a?.id !== i + 1) err(file, `acceptance[${i}].id 应为 ${i + 1}（从 1 连续递增）`)
    for (const k of ['scene', 'expect'])
      if (typeof a?.[k] !== 'string' || !a[k]) err(file, `acceptance[${i}] 缺少 ${k}`)
  })

  if (spec.defaults !== undefined && !isPlainObject(spec.defaults)) err(file, 'defaults 必须是对象')
  if (spec.notes !== undefined && (!Array.isArray(spec.notes) || spec.notes.some(x => typeof x !== 'string')))
    err(file, 'notes 必须是 string[]')

  // 契约正文禁止组件库专有 API 名（reference 字段除外）
  const body = JSON.stringify({ ...spec, reference: undefined })
  for (const banned of ['NProps', 'NButton', 'NSelect', 'NDataTable', 'naive-ui', 'naiveUI'])
    if (body.includes(banned)) err(file, `契约正文出现库专有名词 "${banned}"（只允许出现在 reference）`)
}

let count = 0
for (const series of readdirSync(SERIES_DIR)) {
  const seriesDir = join(SERIES_DIR, series)
  for (const comp of readdirSync(seriesDir)) {
    const compDir = join(seriesDir, comp)
    const specFile = join(compDir, 'spec.json')
    if (!existsSync(specFile)) continue
    count++
    const rel = `series/${series}/${comp}/spec.json`
    let spec
    try {
      spec = JSON.parse(readFileSync(specFile, 'utf8'))
    } catch (e) {
      err(rel, `JSON 解析失败: ${e.message}`)
      continue
    }
    validateSpec(rel, spec, comp)
    if (!existsSync(join(compDir, 'spec.md'))) err(rel, '缺少配套 spec.md')
  }
}

if (errors.length) {
  console.error(`✗ 校验失败（${count} 份 spec，${errors.length} 个问题）：`)
  for (const e of errors) console.error(`  - ${e}`)
  process.exit(1)
}
console.log(`✓ 校验通过：${count} 份 spec.json 全部合法`)