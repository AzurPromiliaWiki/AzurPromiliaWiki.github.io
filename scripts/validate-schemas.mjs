import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const SCHEMA_DIR = path.join(ROOT, 'src', 'data', 'schemas')
const DATA_DIR = path.join(ROOT, 'src', 'data', 'generated')

const MAX_ERRORS_PER_FILE = 20

const DATA_TARGETS = [
  { file: 'attrs.json', schema: 'attrs.schema.json', isArray: false },
  { file: 'characters.json', schema: 'character.schema.json', isArray: true },
  { file: 'kibo.json', schema: 'kibo.schema.json', isArray: true },
  { file: 'eggs.json', schema: 'egg.schema.json', isArray: true },
  { file: 'soulessences.json', schema: 'soulessence.schema.json', isArray: true },
  { file: 'equipment.json', schema: 'equipment.schema.json', isArray: true },
  { file: 'items.json', schema: 'item.schema.json', isArray: true },
  { file: 'dungeons.json', schema: 'dungeon.schema.json', isArray: true },
  { file: 'gacha.json', schema: 'gacha.schema.json', isArray: true },
  { file: 'homestead.json', schema: 'homestead.schema.json', isArray: true },
  { file: 'events.json', schema: 'event.schema.json', isArray: true },
  { file: 'kibo-system.json', schema: 'kibo-system.schema.json', isArray: false },
  { file: 'kibo-starsoul-nodes.json', schema: 'kibo-starsoul-nodes.schema.json', isArray: false },
  { file: 'kibo-dnas.json', schema: 'kibo-dnas.schema.json', isArray: false },
  { file: 'kibo-skills.json', schema: 'kibo-skills.schema.json', isArray: false },
  { file: 'kibo-duel-skills.json', schema: 'kibo-duel-skills.schema.json', isArray: false },
  { file: 'kibo-duel-tags.json', schema: 'kibo-duel-tags.schema.json', isArray: false },
  { file: 'kibo-duel-base-stats.json', schema: 'kibo-duel-base-stats.schema.json', isArray: false },
  { file: 'kibo-research-levels.json', schema: 'kibo-research-levels.schema.json', isArray: false },
  { file: 'kibo-homestead-talents.json', schema: 'kibo-homestead-talents.schema.json', isArray: false },
  { file: 'kibo-farm-products.json', schema: 'kibo-farm-products.schema.json', isArray: false },
  { file: 'character-talent-runes.json', schema: 'character-talent-runes.schema.json', isArray: false },
  { file: 'equipment-sets.json', schema: 'equipment-sets.schema.json', isArray: false },
  { file: 'equipment-system.json', schema: 'equipment-system.schema.json', isArray: false },
  { file: 'shop.json', schema: 'shop.schema.json', isArray: false },
]

const IGNORED_DATA_FILES = new Set([
  'manifest.json',
  'explore-maps.json',
  'explore-map-100.json',
  'explore-map-101.json',
  'explore-map-200.json',
  'explore-map-701.json',
  'enemies.json',
])

const schemaCache = new Map()
const regexCache = new Map()

function loadSchema(filename) {
  const normalized = path.basename(filename)
  if (!schemaCache.has(normalized)) {
    const fullPath = path.join(SCHEMA_DIR, normalized)
    schemaCache.set(normalized, JSON.parse(readFileSync(fullPath, 'utf8')))
  }
  return schemaCache.get(normalized)
}

function resolvePointer(doc, pointer) {
  if (!pointer || pointer === '#') return doc
  const parts = pointer
    .replace(/^#\/?/, '')
    .split('/')
    .map((p) => p.replaceAll('~1', '/').replaceAll('~0', '~'))
  let cur = doc
  for (const part of parts) {
    if (cur === null || typeof cur !== 'object' || !(part in cur)) {
      throw new Error(`Unresolvable JSON pointer "${pointer}"`)
    }
    cur = cur[part]
  }
  return cur
}

function resolveRef(ref, currentFile) {
  const [filePart, hashPart] = ref.split('#')
  const targetFile = filePart ? path.basename(filePart) : currentFile
  const targetDoc = loadSchema(targetFile)
  const targetSchema = resolvePointer(targetDoc, hashPart ? `#${hashPart}` : '#')
  return { schema: targetSchema, file: targetFile }
}

function getRegex(pattern) {
  if (!regexCache.has(pattern)) {
    regexCache.set(pattern, new RegExp(pattern))
  }
  return regexCache.get(pattern)
}

function checkType(value, expected) {
  if (Array.isArray(expected)) {
    return expected.some((t) => checkType(value, t))
  }
  switch (expected) {
    case 'null':
      return value === null
    case 'boolean':
      return typeof value === 'boolean'
    case 'string':
      return typeof value === 'string'
    case 'number':
      return typeof value === 'number' && Number.isFinite(value)
    case 'integer':
      return typeof value === 'number' && Number.isInteger(value)
    case 'array':
      return Array.isArray(value)
    case 'object':
      return value !== null && typeof value === 'object' && !Array.isArray(value)
    default:
      return false
  }
}

function deepEqual(a, b) {
  if (a === b) return true
  if (typeof a !== typeof b || a === null || b === null) return false
  if (Array.isArray(a) !== Array.isArray(b)) return false
  if (Array.isArray(a)) {
    return a.length === b.length && a.every((v, i) => deepEqual(v, b[i]))
  }
  if (typeof a === 'object') {
    const ka = Object.keys(a)
    const kb = Object.keys(b)
    return ka.length === kb.length && ka.every((k) => k in b && deepEqual(a[k], b[k]))
  }
  return false
}

/**
 * Validate `value` against `schema` (Draft 2020-12 subset).
 * Returns `{ valid: boolean, evaluatedProps: Set<string> }`.
 */
function validateNode(value, schema, currentFile, instancePath, errors) {
  const evaluatedProps = new Set()
  const startLen = errors.length

  const pushError = (msg) => {
    if (errors.length < MAX_ERRORS_PER_FILE) {
      errors.push(`${instancePath || '/'}: ${msg}`)
    }
  }

  if (schema === true) return { valid: true, evaluatedProps }
  if (schema === false) {
    pushError('value is disallowed by schema (false)')
    return { valid: false, evaluatedProps }
  }

  if (schema.$ref) {
    const target = resolveRef(schema.$ref, currentFile)
    const refRes = validateNode(value, target.schema, target.file, instancePath, errors)
    for (const p of refRes.evaluatedProps) evaluatedProps.add(p)
  }

  if (schema.type !== undefined && !checkType(value, schema.type)) {
    pushError(`expected type ${JSON.stringify(schema.type)}, got ${value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value}`)
    return { valid: false, evaluatedProps }
  }

  if ('const' in schema && !deepEqual(value, schema.const)) {
    pushError(`expected const ${JSON.stringify(schema.const)}, got ${JSON.stringify(value)}`)
  }

  if (schema.enum && !schema.enum.some((item) => deepEqual(value, item))) {
    pushError(`value ${JSON.stringify(value)} is not in enum [${schema.enum.join(', ')}]`)
  }

  if (typeof value === 'string') {
    if (schema.minLength !== undefined && value.length < schema.minLength) {
      pushError(`string length ${value.length} < minLength ${schema.minLength}`)
    }
    if (schema.maxLength !== undefined && value.length > schema.maxLength) {
      pushError(`string length ${value.length} > maxLength ${schema.maxLength}`)
    }
    if (schema.pattern !== undefined && !getRegex(schema.pattern).test(value)) {
      pushError(`string ${JSON.stringify(value)} does not match pattern ${schema.pattern}`)
    }
  }

  if (typeof value === 'number') {
    if (schema.minimum !== undefined && value < schema.minimum) {
      pushError(`number ${value} < minimum ${schema.minimum}`)
    }
    if (schema.maximum !== undefined && value > schema.maximum) {
      pushError(`number ${value} > maximum ${schema.maximum}`)
    }
  }

  if (Array.isArray(value)) {
    if (schema.minItems !== undefined && value.length < schema.minItems) {
      pushError(`array length ${value.length} < minItems ${schema.minItems}`)
    }
    if (schema.maxItems !== undefined && value.length > schema.maxItems) {
      pushError(`array length ${value.length} > maxItems ${schema.maxItems}`)
    }
    if (schema.uniqueItems) {
      const seenPrimitives = new Set()
      const seenObjects = []
      for (let i = 0; i < value.length; i++) {
        const item = value[i]
        if (item === null || typeof item !== 'object') {
          const key = `${typeof item}:${String(item)}`
          if (seenPrimitives.has(key)) {
            pushError(`duplicate item at index ${i}: ${JSON.stringify(item)}`)
            break
          }
          seenPrimitives.add(key)
        } else {
          if (seenObjects.some((prev) => deepEqual(prev, item))) {
            pushError(`duplicate object item at index ${i}`)
            break
          }
          seenObjects.push(item)
        }
      }
    }
    const prefixCount = Array.isArray(schema.prefixItems) ? schema.prefixItems.length : 0
    for (let i = 0; i < prefixCount && i < value.length; i++) {
      validateNode(value[i], schema.prefixItems[i], currentFile, `${instancePath}/${i}`, errors)
      if (errors.length >= MAX_ERRORS_PER_FILE) break
    }
    if (schema.items !== undefined) {
      for (let i = prefixCount; i < value.length; i++) {
        validateNode(value[i], schema.items, currentFile, `${instancePath}/${i}`, errors)
        if (errors.length >= MAX_ERRORS_PER_FILE) break
      }
    }
  }

  const isPlainObj = value !== null && typeof value === 'object' && !Array.isArray(value)

  if (isPlainObj) {
    const keys = Object.keys(value)
    if (schema.minProperties !== undefined && keys.length < schema.minProperties) {
      pushError(`object has ${keys.length} properties, expected >= ${schema.minProperties}`)
    }
    if (schema.required) {
      for (const req of schema.required) {
        if (!(req in value)) {
          pushError(`missing required property "${req}"`)
        }
      }
    }
    if (schema.properties) {
      for (const [prop, propSchema] of Object.entries(schema.properties)) {
        if (prop in value) {
          evaluatedProps.add(prop)
          validateNode(value[prop], propSchema, currentFile, `${instancePath}/${prop}`, errors)
          if (errors.length >= MAX_ERRORS_PER_FILE) break
        }
      }
    }
    if (schema.additionalProperties !== undefined) {
      const declared = schema.properties ? new Set(Object.keys(schema.properties)) : new Set()
      for (const key of keys) {
        if (declared.has(key)) continue
        evaluatedProps.add(key)
        if (schema.additionalProperties === false) {
          pushError(`unexpected property "${key}"`)
        } else if (typeof schema.additionalProperties === 'object') {
          validateNode(
            value[key],
            schema.additionalProperties,
            currentFile,
            `${instancePath}/${key}`,
            errors,
          )
        }
        if (errors.length >= MAX_ERRORS_PER_FILE) break
      }
    }
  }

  if (schema.allOf) {
    for (const sub of schema.allOf) {
      const subRes = validateNode(value, sub, currentFile, instancePath, errors)
      for (const p of subRes.evaluatedProps) evaluatedProps.add(p)
      if (errors.length >= MAX_ERRORS_PER_FILE) break
    }
  }

  if (schema.anyOf) {
    let anyPassed = false
    for (const sub of schema.anyOf) {
      const subErrors = []
      const subRes = validateNode(value, sub, currentFile, instancePath, subErrors)
      if (subErrors.length === 0) {
        anyPassed = true
        for (const p of subRes.evaluatedProps) evaluatedProps.add(p)
      }
    }
    if (!anyPassed) {
      pushError('value does not match any schema in anyOf')
    }
  }

  if (schema.oneOf) {
    let matches = 0
    for (const sub of schema.oneOf) {
      const subErrors = []
      const subRes = validateNode(value, sub, currentFile, instancePath, subErrors)
      if (subErrors.length === 0) {
        matches++
        for (const p of subRes.evaluatedProps) evaluatedProps.add(p)
      }
    }
    if (matches !== 1) {
      pushError(`expected exactly 1 schema match in oneOf, got ${matches}`)
    }
  }

  if (isPlainObj && schema.unevaluatedProperties === false) {
    for (const key of Object.keys(value)) {
      if (!evaluatedProps.has(key)) {
        pushError(`unevaluated property "${key}"`)
      }
    }
  }

  return { valid: errors.length === startLen, evaluatedProps }
}

function main() {
  const startTime = performance.now()
  const knownFiles = new Set([...DATA_TARGETS.map((t) => t.file), ...IGNORED_DATA_FILES])
  const actualFiles = readdirSync(DATA_DIR).filter((f) => f.endsWith('.json'))
  const unknownFiles = actualFiles.filter((f) => !knownFiles.has(f))

  let hasFailure = false

  if (unknownFiles.length > 0) {
    hasFailure = true
    console.error(`Unregistered generated JSON files without schema mapping: ${unknownFiles.join(', ')}`)
  }

  let totalRecords = 0
  const loadedData = new Map()

  for (const target of DATA_TARGETS) {
    const filePath = path.join(DATA_DIR, target.file)
    const data = JSON.parse(readFileSync(filePath, 'utf8'))
    loadedData.set(target.file, data)
    const schema = loadSchema(target.schema)
    const errors = []

    if (target.isArray) {
      if (!Array.isArray(data)) {
        errors.push(`/: expected top-level array, got ${typeof data}`)
      } else {
        totalRecords += data.length
        for (let i = 0; i < data.length; i++) {
          const item = data[i]
          const label = item && typeof item === 'object' && item.id ? `[${i}:${item.id}]` : `[${i}]`
          validateNode(item, schema, target.schema, label, errors)
          if (errors.length >= MAX_ERRORS_PER_FILE) break
        }
      }
    } else {
      totalRecords += 1
      validateNode(data, schema, target.schema, '', errors)
    }

    if (errors.length > 0) {
      hasFailure = true
      console.error(`\n[FAIL] ${target.file} (against ${target.schema}):`)
      for (const err of errors) {
        console.error(`  - ${err}`)
      }
      if (errors.length >= MAX_ERRORS_PER_FILE) {
        console.error(`  ... (capped at ${MAX_ERRORS_PER_FILE} errors)`)
      }
    } else {
      const countLabel = target.isArray ? `${data.length} entries` : '1 object'
      console.log(`[OK]   ${target.file.padEnd(22)} (${countLabel})`)
    }
  }

  // Validate normalized foreign-key relations across dictionaries
  const fkErrors = []
  let checkedRefs = 0
  const checkDictRef = (sourceLabel, targetFile, refVal) => {
    checkedRefs++
    const dict = loadedData.get(targetFile)
    if (!dict || typeof dict !== 'object' || !(String(refVal) in dict)) {
      if (fkErrors.length < MAX_ERRORS_PER_FILE) {
        fkErrors.push(`${sourceLabel}: missing key "${String(refVal)}" in ${targetFile}`)
      }
    }
  }

  for (const k of loadedData.get('kibo.json') ?? []) {
    const label = k.id ?? k.slug ?? '?'
    for (const id of k.starsoulNodeIds ?? []) checkDictRef(`kibo[${label}].starsoulNodeIds`, 'kibo-starsoul-nodes.json', id)
    for (const id of k.recommendedDnaIds ?? []) checkDictRef(`kibo[${label}].recommendedDnaIds`, 'kibo-dnas.json', id)
    for (const id of k.specialDnaIds ?? []) checkDictRef(`kibo[${label}].specialDnaIds`, 'kibo-dnas.json', id)
    for (const id of k.innateDnaIds ?? []) checkDictRef(`kibo[${label}].innateDnaIds`, 'kibo-dnas.json', id)
    for (const sk of k.skills ?? []) checkDictRef(`kibo[${label}].skills`, 'kibo-skills.json', sk.id)
    for (const sk of k.duel?.skills ?? []) checkDictRef(`kibo[${label}].duel.skills`, 'kibo-duel-skills.json', sk.id)
    for (const id of k.duel?.tagIds ?? []) checkDictRef(`kibo[${label}].duel.tagIds`, 'kibo-duel-tags.json', id)
    for (const id of k.duel?.baseStatKeys ?? []) checkDictRef(`kibo[${label}].duel.baseStatKeys`, 'kibo-duel-base-stats.json', id)
    for (const id of k.codexResearch?.levelKeys ?? []) checkDictRef(`kibo[${label}].codexResearch.levelKeys`, 'kibo-research-levels.json', id)
    for (const ld of k.homestead?.laborDetails ?? []) {
      for (const id of ld.talentIds ?? []) checkDictRef(`kibo[${label}].homestead.laborDetails.talentIds`, 'kibo-homestead-talents.json', id)
    }
    for (const id of k.homestead?.farmProductIds ?? []) {
      checkDictRef(`kibo[${label}].homestead.farmProductIds`, 'kibo-farm-products.json', id)
    }
  }
  for (const ch of loadedData.get('characters.json') ?? []) {
    const label = ch.id ?? ch.slug ?? '?'
    for (const tr of ch.talentRanks ?? []) {
      for (const id of tr.nodeIds ?? []) checkDictRef(`characters[${label}].talentRanks.nodeIds`, 'character-talent-runes.json', id)
    }
  }

  for (const eq of loadedData.get('equipment.json') ?? []) {
    if (eq.setId !== undefined && eq.setId !== null) {
      checkDictRef(`equipment[${eq.id ?? '?'}].setId`, 'equipment-sets.json', eq.setId)
    }
  }
  for (const hs of loadedData.get('homestead.json') ?? []) {
    for (const id of hs.talentIds ?? []) {
      checkDictRef(`homestead[${hs.id ?? '?'}].talentIds`, 'kibo-homestead-talents.json', id)
    }
  }

  if (fkErrors.length > 0) {
    hasFailure = true
    console.error('\n[FAIL] Foreign-key relation checks:')
    for (const err of fkErrors) console.error(`  - ${err}`)
  } else {
    console.log(`[OK]   relations              (${checkedRefs} foreign-key refs)`)
  }

  const elapsedMs = Math.round(performance.now() - startTime)
  if (hasFailure) {
    console.error(`\nSchema validation failed (${elapsedMs}ms).`)
    process.exit(1)
  }

  console.log(`\nSchema validation passed: ${DATA_TARGETS.length} files, ${totalRecords} records (${elapsedMs}ms).`)
}

main()
