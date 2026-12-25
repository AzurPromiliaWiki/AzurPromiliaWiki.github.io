type JsonRecord = Record<string, unknown>

export interface KiboNormalizedTables {
  'kibo-starsoul-nodes': Record<string, JsonRecord>
  'kibo-dnas': Record<string, JsonRecord>
  'kibo-skills': Record<string, JsonRecord>
  'kibo-duel-skills': Record<string, JsonRecord>
  'kibo-duel-tags': Record<string, JsonRecord>
  'kibo-duel-base-stats': Record<string, JsonRecord>
  'kibo-research-levels': Record<string, JsonRecord>
  'kibo-homestead-talents': Record<string, JsonRecord>
  'kibo-farm-products': Record<string, JsonRecord>
}

export interface CharacterNormalizedTables {
  'character-talent-runes': Record<string, JsonRecord>
}

export function hydrateAttrs<T>(
  node: T,
  attrsDict: Record<string, JsonRecord>,
): T {
  if (!node || typeof node !== 'object') return node
  if (Array.isArray(node)) {
    return node.map((item) => hydrateAttrs(item, attrsDict)) as unknown as T
  }
  const rec = node as JsonRecord
  if ('attrId' in rec && 'value' in rec && !('name' in rec)) {
    const ref = attrsDict[String(rec.attrId)]
    if (ref) {
      return {
        attrId: rec.attrId,
        attrKey: ref.attrKey,
        name: ref.name,
        value: rec.value,
        ...(ref.isRatio ? { isRatio: true } : {}),
      } as unknown as T
    }
  }
  const out: JsonRecord = {}
  for (const [k, v] of Object.entries(rec)) {
    out[k] = hydrateAttrs(v, attrsDict)
  }
  return out as unknown as T
}

export function hydrateKiboEntries(
  entries: JsonRecord[],
  tables: KiboNormalizedTables,
): JsonRecord[] {
  return entries.map((entry) => {
    const next: JsonRecord = { ...entry }

    if (Array.isArray(entry.starsoulNodeIds)) {
      const dict = tables['kibo-starsoul-nodes']
      next.starsoulNodes = entry.starsoulNodeIds
        .map((id) => dict[String(id)])
        .filter((v): v is JsonRecord => v !== undefined)
      delete next.starsoulNodeIds
    }

    const dnaDict = tables['kibo-dnas']
    for (const [refField, arrField] of [
      ['recommendedDnaIds', 'recommendedDnas'],
      ['specialDnaIds', 'specialDnas'],
      ['innateDnaIds', 'innateDnas'],
    ] as const) {
      if (Array.isArray(entry[refField])) {
        next[arrField] = entry[refField]
          .map((id) => dnaDict[String(id)])
          .filter((v): v is JsonRecord => v !== undefined)
        delete next[refField]
      }
    }

    if (Array.isArray(entry.skills)) {
      const dict = tables['kibo-skills']
      next.skills = (entry.skills as JsonRecord[]).map((sk) => {
        const shared = dict[String(sk.id)]
        return shared ? { ...shared, role: sk.role, slot: sk.slot } : sk
      })
    }

    if (entry.duel && typeof entry.duel === 'object' && !Array.isArray(entry.duel)) {
      const duel: JsonRecord = { ...(entry.duel as JsonRecord) }
      if (Array.isArray(duel.skills)) {
        const dict = tables['kibo-duel-skills']
        duel.skills = (duel.skills as JsonRecord[]).map((sk) => {
          const shared = dict[String(sk.id)]
          return shared ? { ...shared, role: sk.role, slot: sk.slot } : sk
        })
      }
      if (Array.isArray(duel.tagIds)) {
        const dict = tables['kibo-duel-tags']
        duel.tags = duel.tagIds
          .map((id) => dict[String(id)])
          .filter((v): v is JsonRecord => v !== undefined)
        delete duel.tagIds
      }
      if (Array.isArray(duel.baseStatKeys)) {
        const dict = tables['kibo-duel-base-stats']
        duel.baseStats = duel.baseStatKeys
          .map((k) => dict[String(k)])
          .filter((v): v is JsonRecord => v !== undefined)
        delete duel.baseStatKeys
      }
      next.duel = duel
    }

    if (
      entry.codexResearch &&
      typeof entry.codexResearch === 'object' &&
      !Array.isArray(entry.codexResearch) &&
      Array.isArray((entry.codexResearch as JsonRecord).levelKeys)
    ) {
      const dict = tables['kibo-research-levels']
      const cr: JsonRecord = { ...(entry.codexResearch as JsonRecord) }
      cr.levels = (cr.levelKeys as unknown[])
        .map((k) => dict[String(k)])
        .filter((v): v is JsonRecord => v !== undefined)
      delete cr.levelKeys
      next.codexResearch = cr
    }

    if (
      entry.homestead &&
      typeof entry.homestead === 'object' &&
      !Array.isArray(entry.homestead)
    ) {
      const hs: JsonRecord = { ...(entry.homestead as JsonRecord) }
      if (Array.isArray(hs.laborDetails)) {
        const dict = tables['kibo-homestead-talents']
        hs.laborDetails = (hs.laborDetails as JsonRecord[]).map((ld) => {
          if (!Array.isArray(ld.talentIds)) return ld
          const { talentIds, ...rest } = ld
          return {
            ...rest,
            talents: talentIds
              .map((id) => dict[String(id)])
              .filter((v): v is JsonRecord => v !== undefined),
          }
        })
      }
      if (Array.isArray(hs.farmProductIds)) {
        const fpDict = tables['kibo-farm-products']
        hs.farmProducts = (hs.farmProductIds as unknown[])
          .map((id) => fpDict[String(id)])
          .filter((v): v is JsonRecord => v !== undefined)
        delete hs.farmProductIds
      }
      next.homestead = hs
    }

    return next
  })
}

export function hydrateHomesteadEntries(
  entries: JsonRecord[],
  talentsDict: Record<string, JsonRecord>,
): JsonRecord[] {
  return entries.map((entry) => {
    if (!Array.isArray(entry.talentIds)) return entry
    const { talentIds, ...rest } = entry
    return {
      ...rest,
      talents: talentIds
        .map((id) => talentsDict[String(id)])
        .filter((v): v is JsonRecord => v !== undefined),
    }
  })
}

export function hydrateEquipmentEntries(
  entries: JsonRecord[],
  setsDict: Record<string, JsonRecord>,
): JsonRecord[] {
  return entries.map((entry) => {
    if (entry.setId === undefined || entry.setId === null) return entry
    const setObj = setsDict[String(entry.setId)]
    if (!setObj) return entry
    return {
      ...entry,
      ...(setObj.name ? { setName: setObj.name } : {}),
      ...(Array.isArray(setObj.bonuses) && setObj.bonuses.length > 0
        ? { setBonuses: setObj.bonuses }
        : {}),
    }
  })
}

export function hydrateCharacterEntries(
  entries: JsonRecord[],
  tables: CharacterNormalizedTables,
): JsonRecord[] {
  const runeDict = tables['character-talent-runes']
  return entries.map((ch) => {
    const next: JsonRecord = { ...ch }
    if (Array.isArray(ch.talentRanks)) {
      next.talentRanks = (ch.talentRanks as JsonRecord[]).map((tr) => {
        if (!Array.isArray(tr.nodeIds)) return tr
        const { nodeIds, ...rest } = tr
        return {
          ...rest,
          nodes: nodeIds
            .map((id) => runeDict[String(id)])
            .filter((v): v is JsonRecord => v !== undefined),
        }
      })
    }
    return next
  })
}
