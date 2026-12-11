export interface HijriDate {
  day: number
  month: number // 1-12
  year: number
  monthName: string
  formatted: string
  isRamadan: boolean
}

export interface HolidayItem {
  name: string
  dateLabel: string
  daysLeft: number
}

const MISRI_MONTHS = [
  'Moharram al-Haram',
  'Safar al-Muzaffar',
  'Rabi al-Awwal',
  'Rabi al-Akhar',
  'Jumada al-Ula',
  'Jumada al-Ukhra',
  'Rajab al-Asab',
  'Shaban al-Karim',
  'Ramadan al-Moazzam',
  'Shawwal al-Mukarram',
  'Zilqad al-Haram',
  'Zilhaj al-Haram',
]

/**
 * Converts a Gregorian Date to the Misri (Fatimid/Dawoodi Bohra) Hijri date
 * using the standard tabular Islamic (Misri) Julian Day algorithm.
 */
export function getMisriHijriDate(date: Date = new Date()): HijriDate {
  const y = date.getFullYear()
  const m = date.getMonth() + 1
  const d = date.getDate()

  // Gregorian to Julian Day Number
  const a = Math.floor((14 - m) / 12)
  const y1 = y + 4800 - a
  const m1 = m + 12 * a - 3
  const jdn =
    d +
    Math.floor((153 * m1 + 2) / 5) +
    365 * y1 +
    Math.floor(y1 / 4) -
    Math.floor(y1 / 100) +
    Math.floor(y1 / 400) -
    32045

  // Julian Day Number to Misri (Fatimid/Dawoodi Bohra) date
  const l = jdn - 1948438 + 10632
  const n = Math.floor((l - 1) / 10631)
  const l1 = l - 10631 * n + 354
  const j =
    Math.floor((10985 - l1) / 5316) * Math.floor((50 * l1) / 17719) +
    Math.floor(l1 / 5670) * Math.floor((43 * l1) / 15238)
  const l2 =
    l1 -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29

  const hMonth = Math.floor((24 * l2) / 709)
  const hDay = l2 - Math.floor((709 * hMonth) / 24)
  const hYear = 30 * n + j - 30

  const monthName = MISRI_MONTHS[hMonth - 1] || MISRI_MONTHS[0]

  return {
    day: hDay,
    month: hMonth,
    year: hYear,
    monthName,
    formatted: `${hDay} ${monthName} ${hYear} H`,
    isRamadan: hMonth === 9,
  }
}

/**
 * Returns upcoming standard public holidays (excluding Miqaats).
 */
export function getUpcomingHolidays(now: Date = new Date()): HolidayItem[] {
  const year = now.getFullYear()
  const todayMidnight = new Date(year, now.getMonth(), now.getDate()).getTime()

  const fixedHolidays = [
    { name: 'New Year’s Day', month: 0, day: 1 },
    { name: 'Republic Day', month: 0, day: 26 },
    { name: 'Holi', month: 2, day: 14 },
    { name: 'Good Friday', month: 3, day: 3 },
    { name: 'Independence Day', month: 7, day: 15 },
    { name: 'Gandhi Jayanti', month: 9, day: 2 },
    { name: 'Diwali', month: 10, day: 8 },
    { name: 'Christmas Day', month: 11, day: 25 },
  ]

  const upcoming: HolidayItem[] = []

  for (const h of fixedHolidays) {
    let target = new Date(year, h.month, h.day)
    if (target.getTime() < todayMidnight) {
      target = new Date(year + 1, h.month, h.day)
    }
    const diffDays = Math.round((target.getTime() - todayMidnight) / (1000 * 60 * 60 * 24))
    upcoming.push({
      name: h.name,
      dateLabel: target.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
      daysLeft: diffDays,
    })
  }

  return upcoming.sort((a, b) => a.daysLeft - b.daysLeft).slice(0, 4)
}
