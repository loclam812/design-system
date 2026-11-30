import * as T from '../thumbs/navigation'
import { demosOf } from './demos'
import type { CatalogEntry } from './types'

export const navigationEntries: CatalogEntry[] = [
  {
    slug: 'tabs',
    name: 'Tabs',
    group: 'Navigation',
    summary: 'Switches between views of one object without leaving the page.',
    exports: ['Tabs', 'TabsContent', 'TabsList', 'TabsTrigger'],
    Thumbnail: T.TabsThumb,
    demos: demosOf('tabs', [['patient', 'Patient record'], ['overflowing', 'Overflowing tabs']]),
  },
  {
    slug: 'breadcrumb',
    name: 'Breadcrumb',
    group: 'Navigation',
    summary: 'Shows where a page sits in the hierarchy and links back up.',
    exports: ['Breadcrumb', 'BreadcrumbItem', 'BreadcrumbLink', 'BreadcrumbPage'],
    Thumbnail: T.BreadcrumbThumb,
    demos: demosOf('breadcrumb', [['trail', 'Trail']]),
  },
  {
    slug: 'pagination',
    name: 'Pagination',
    group: 'Navigation',
    summary: 'Moves through long lists page by page, collapsing distant pages.',
    exports: ['Pagination'],
    Thumbnail: T.PaginationThumb,
    demos: demosOf('pagination', [['default', 'Middle page with count'], ['few-pages', 'Few pages']]),
  },
]
