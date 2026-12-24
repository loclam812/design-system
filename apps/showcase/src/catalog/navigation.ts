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
    demos: demosOf('tabs', [['patient', 'Patient record'], ['overflowing', 'Overflowing tabs'], ['disabled-active', 'Open tab that is unavailable']]),
  },
  {
    slug: 'link',
    name: 'Link',
    group: 'Navigation',
    summary: 'Goes to another page, record or site: underlined inside a sentence, marked when it opens a new tab.',
    exports: ['Link'],
    Thumbnail: T.LinkThumb,
    demos: demosOf('link', [['placements', 'Inline, standalone and new-tab links']]),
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
  {
    slug: 'notification-center',
    name: 'NotificationCenter',
    group: 'Navigation',
    summary: 'A bell in the app bar with the unread count, opening a panel of notifications that link to their records.',
    exports: ['NotificationCenter'],
    Thumbnail: T.NotificationCenterThumb,
    demos: demosOf('notification-center', [['inbox', 'Unread, Mark all as read and Show older'], ['states', 'Loading, error and empty']]),
  },
]
