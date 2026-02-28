import type { Section } from './types'

const JUZ_NAMES: string[] = [
  'الجزء الأول - الم',
  'الجزء الثاني - سيقول',
  'الجزء الثالث - تلك الرسل',
  'الجزء الرابع - لن تنالوا',
  'الجزء الخامس - والمحصنات',
  'الجزء السادس - لا يحب الله',
  'الجزء السابع - وإذا سمعوا',
  'الجزء الثامن - ولو أننا',
  'الجزء التاسع - قال الملأ',
  'الجزء العاشر - واعلموا',
  'الجزء الحادي عشر - يعتذرون',
  'الجزء الثاني عشر - وما من دابة',
  'الجزء الثالث عشر - وما أبرئ',
  'الجزء الرابع عشر - ربما',
  'الجزء الخامس عشر - سبحان الذي',
  'الجزء السادس عشر - قال ألم',
  'الجزء السابع عشر - اقترب للناس',
  'الجزء الثامن عشر - قد أفلح',
  'الجزء التاسع عشر - وقال الذين',
  'الجزء العشرون - أمن خلق',
  'الجزء الحادي والعشرون - اتل ما أوحي',
  'الجزء الثاني والعشرون - ومن يقنت',
  'الجزء الثالث والعشرون - وما لي',
  'الجزء الرابع والعشرون - فمن أظلم',
  'الجزء الخامس والعشرون - إليه يرد',
  'الجزء السادس والعشرون - حم',
  'الجزء السابع والعشرون - قال فما خطبكم',
  'الجزء الثامن والعشرون - قد سمع الله',
  'الجزء التاسع والعشرون - تبارك',
  'الجزء الثلاثون - عم',
]

const HIZB_NAMES: string[] = Array.from({ length: 60 }, (_, i) => {
  const num = i + 1
  const juzNum = Math.ceil(num / 2)
  const half = num % 2 === 1 ? 'النصف الأول' : 'النصف الثاني'
  return `الحزب ${num} (${half} من الجزء ${juzNum})`
})

export function generateJuzSections(): Section[] {
  return JUZ_NAMES.map((name, i) => ({
    id: i + 1,
    title: name,
    status: 'available' as const,
  }))
}

export function generateHizbSections(): Section[] {
  return HIZB_NAMES.map((name, i) => ({
    id: i + 1,
    title: name,
    status: 'available' as const,
  }))
}

export function generateCustomSections(
  sections: { title: string; description?: string }[]
): Section[] {
  return sections.map((s, i) => ({
    id: i + 1,
    title: s.title,
    description: s.description,
    status: 'available' as const,
  }))
}
