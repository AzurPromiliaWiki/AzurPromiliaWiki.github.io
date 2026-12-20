import {
  CHARACTERS,
  EQUIPMENT_LIST,
  ITEMS_LIST,
  KIBO_LIST,
  SOULESSENCES_LIST,
} from '@/data'

export const CHARACTER_BY_ID = new Map(CHARACTERS.map((entry) => [entry.id, entry]))
export const KIBO_BY_ID = new Map(KIBO_LIST.map((entry) => [entry.id, entry]))
export const SOULESSENCE_BY_ID = new Map(SOULESSENCES_LIST.map((entry) => [entry.id, entry]))
export const ITEM_BY_ID = new Map(ITEMS_LIST.map((entry) => [entry.id, entry]))
export const EQUIPMENT_BY_ID = new Map(EQUIPMENT_LIST.map((entry) => [entry.id, entry]))
