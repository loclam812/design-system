import { displayEntries } from './display'
import { formEntries } from './form'
import { layoutEntries } from './layout'
import { navigationEntries } from './navigation'
import { overlayEntries } from './overlay'
import { groups, type CatalogEntry } from './types'

const all: CatalogEntry[] = [...formEntries, ...overlayEntries, ...navigationEntries, ...displayEntries, ...layoutEntries]

/** Entries in display order: grouped by `groups`, keeping the order written in each group file. */
export const catalog: CatalogEntry[] = groups.flatMap((group) => all.filter((entry) => entry.group === group))
