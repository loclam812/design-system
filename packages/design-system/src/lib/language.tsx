import { createContext, type ReactNode, useContext } from 'react'
import type { Locale } from 'react-day-picker'
import type { AppBarLabels, AppShellLabels, SideNavLabels } from '../components/app-shell/app-shell.js'
import type { AvatarGroupLabels } from '../components/avatar/avatar.js'
import type { BottomNavLabels, BottomNavMoreProps } from '../components/bottom-nav/bottom-nav.js'
import type { BreadcrumbLabels } from '../components/breadcrumb/breadcrumb.js'
import type { ChartLabels } from '../components/chart/chart.js'
import type { ComboboxLabels } from '../components/combobox/combobox.js'
import type { CommandErrorLabels, CommandPaletteLabels } from '../components/command-palette/command-palette.js'
import type { CommentThreadLabels } from '../components/comment-thread/comment-thread.js'
import type { ContextualHelpLabels } from '../components/contextual-help/contextual-help.js'
import type { TypedDatePickerProps } from '../components/date-picker/date-picker.js'
import type { DateRangePickerProps } from '../components/date-range-picker/date-range-picker.js'
import type { DescriptionItemLabels } from '../components/description-list/description-list.js'
import type { DialogLabels } from '../components/dialog/dialog.js'
import type { FileItemLabels, FileUploadLabels } from '../components/file-upload/file-upload.js'
import type { FilterBarLabels, FilterLabels } from '../components/filter-bar/filter-bar.js'
import type { ActionBarLabels } from '../components/form-section/form-section.js'
import type { LightboxLabels } from '../components/lightbox/lightbox.js'
import type { LinkProps } from '../components/link/link.js'
import type { ListProps } from '../components/list/list.js'
import type { MediaThumbnailLabels } from '../components/media-thumbnail/media-thumbnail.js'
import type { MeterLabels } from '../components/meter/meter.js'
import type { MultiSelectLabels } from '../components/multi-select/multi-select.js'
import type { NotificationCenterLabels } from '../components/notification-center/notification-center.js'
import type { NumberInputProps } from '../components/number-input/number-input.js'
import type { PageHeaderLabels } from '../components/page/page.js'
import type { PaginationLabels } from '../components/pagination/pagination.js'
import type { SearchFieldProps } from '../components/search-field/search-field.js'
import type { StepperLabels } from '../components/stepper/stepper.js'
import type { TableToolbarLabels } from '../components/table/table.js'
import type { TagGroupLabels } from '../components/tag/tag.js'
import type { TimePickerProps } from '../components/time-picker/time-picker.js'
import type { TimelineLabels } from '../components/timeline/timeline.js'
import type { TopNavLabels } from '../components/top-nav/top-nav.js'
import type { TreeViewLabels } from '../components/tree-view/tree-view.js'
import type { VideoPlayerLabels } from '../components/video-player/video-player.js'
import { mergeLabels } from './merge-labels.js'

type LabelsOf<Props extends { labels?: unknown }> = NonNullable<Props['labels']>

/** The words of each part: its `labels`, and those that are props of their own, such as `placeholder`. */
export interface LanguageWords {
  ActionBar?: ActionBarLabels
  Alert?: { dismissLabel?: string }
  AppBar?: AppBarLabels
  AppShell?: AppShellLabels
  AvatarGroup?: AvatarGroupLabels
  BottomNav?: BottomNavLabels
  BottomNavMore?: Omit<LabelsOf<BottomNavMoreProps>, 'count'>
  Breadcrumb?: BreadcrumbLabels
  /** Sparkline, BarChart, LineChart and HeatMap. */
  Chart?: ChartLabels & { labelHeading?: string; valueHeading?: string }
  /** No `noResults`: it would take the place of a product's own `emptyText`. */
  Combobox?: Omit<ComboboxLabels, 'noResults'> & { placeholder?: string; searchPlaceholder?: string; emptyText?: string }
  CommandError?: CommandErrorLabels
  CommandLoading?: { text?: string }
  CommandPalette?: CommandPaletteLabels & { placeholder?: string; label?: string }
  CommandPaletteTrigger?: { placeholder?: string; controlKey?: string }
  CommentThread?: CommentThreadLabels
  ContextualHelp?: ContextualHelpLabels
  /** `letters` stand for the digits in the format a typed field shows, such as `dd.mm.yyyy`. */
  DatePicker?: LabelsOf<TypedDatePickerProps> & { placeholder?: string; letters?: { day: string; month: string; year: string } }
  DateRangePicker?: LabelsOf<DateRangePickerProps> & { placeholder?: string }
  DescriptionItem?: DescriptionItemLabels
  /** Dialog, AlertDialog and Sheet. */
  Dialog?: DialogLabels
  Field?: { validatingLabel?: string }
  FileItem?: FileItemLabels
  FileUpload?: FileUploadLabels
  /** FilterSelect, FilterMultiSelect and FilterDateRange. */
  /** No `placeholder`: each filter shows the one of its own field. */
  Filter?: Omit<FilterLabels, 'placeholder'> & { allLabel?: string }
  FilterBar?: FilterBarLabels & { searchLabel?: string }
  InputGroupClear?: { label?: string }
  InputGroupPasswordToggle?: { label?: string }
  Lightbox?: LightboxLabels
  Link?: LabelsOf<LinkProps>
  List?: LabelsOf<ListProps>
  ListItem?: { actionsLabel?: string }
  MediaThumbnail?: MediaThumbnailLabels
  Meter?: MeterLabels
  MultiSelect?: MultiSelectLabels & { placeholder?: string; searchLabel?: string }
  /** The count of a SideNavItem, a TopNavItem, a BottomNavItem and the More button. */
  NavCount?: { count?: (count: number) => string }
  NotificationCenter?: NotificationCenterLabels & { label?: string }
  NumberInput?: LabelsOf<NumberInputProps>
  OtpInput?: { getDigitLabel?: (index: number, length: number) => string }
  PageHeader?: PageHeaderLabels
  Pagination?: PaginationLabels
  SearchField?: LabelsOf<SearchFieldProps>
  Select?: { clear?: string }
  SideNav?: SideNavLabels
  Stepper?: StepperLabels
  TableLoading?: { label?: string }
  TableSelectHead?: { label?: string }
  TableToolbar?: TableToolbarLabels
  TagGroup?: TagGroupLabels
  TimeField?: { placeholder?: string }
  TimePicker?: LabelsOf<TimePickerProps> & { placeholder?: string }
  Timeline?: TimelineLabels
  Toaster?: { containerAriaLabel?: string; closeButtonAriaLabel?: string }
  TopNav?: TopNavLabels
  TreeView?: TreeViewLabels
  VideoPlayer?: VideoPlayerLabels
}

export interface Language {
  /** BCP 47 tag for dates, times and numbers, such as `de`. */
  locale: string
  /** The calendar's own locale, from `react-day-picker/locale`. */
  calendar: Partial<Locale>
  words: LanguageWords
}

const LanguageContext = createContext<Language | undefined>(undefined)

/**
 * Sets the language of every component inside it: the words, the dates, times and numbers, and the calendars.
 *
 * Rules:
 * - Put it once around the app, `Toaster` included, and set the same language as `lang` on `<html>`. Without it, or with no `language`, the components speak English.
 * - A component's own `labels`, `placeholder`, `locale` and the like win over it, so a product changes one word where it is used.
 * - In Next.js, render it in a file of the app with "use client", and change words of a language there: a Server Component cannot read into it.
 */
export function LanguageProvider({ language, children }: { language?: Language; children?: ReactNode }) {
  return <LanguageContext value={language}>{children}</LanguageContext>
}

export const useLanguage = () => useContext(LanguageContext)

/** The words the language has for a part. */
export const useWords = <Part extends keyof LanguageWords>(part: Part): LanguageWords[Part] => useLanguage()?.words[part]

/** A part's own `labels` over the words of the language. */
export function useLabels<Part extends keyof LanguageWords, Labels extends object>(part: Part, own: Labels | undefined): Labels | undefined {
  const words = useWords(part)
  return words ? mergeLabels(words as Labels, own) : own
}

export function useLocale(own: string | undefined) {
  const language = useLanguage()
  return own ?? language?.locale
}
