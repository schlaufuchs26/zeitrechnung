/**
 * Ten documents, each dated in a calendar that is not the Gregorian one.
 *
 * Every displayed date was computed from the Gregorian date with ICU's
 * calendar implementations (the same data browsers use for `Intl`), then
 * checked by hand against the printed string: see `tests/rounds.test.ts`,
 * which re-derives the year for every round from `iso` and `icuCalendar`.
 */
type Hint = {
  id: string;
  label: string;
  text: string;
};

export type Round = {
  id: string;
  calendarId: string;
  /** What kind of paper the date is printed on. */
  document: string;
  /** The date as printed, in the calendar's own script. */
  display: string;
  /** The same date in Latin letters, for readers without the font. */
  transliteration: string;
  footnote: string;
  iso: string;
  gregorian: string;
  /** ICU calendar name, used by the data test; null when counted by hand. */
  icuCalendar: string | null;
  calendarYear: number;
  hints: readonly Hint[];
  reveal: {
    nativeName: string;
    counts: string;
    offset: string;
    usedBy: string;
    tell: string;
  };
};

export const ROUNDS: readonly Round[] = [
  {
    id: "thai-vaccination",
    calendarId: "thai",
    document: "vaccination record · provincial health office",
    display: "๑๔/๐๓/๒๕๖๙",
    transliteration: "14 / 03 / 2569",
    footnote: "form 7-A · copy for the archive",
    iso: "2026-03-14",
    gregorian: "14 March 2026",
    icuCalendar: "buddhist",
    calendarYear: 2569,
    hints: [
      {
        id: "digits",
        label: "The digits",
        text: "๑ ๔ ๓ ๕ ๖ ๙ are Thai numerals; the same shapes sit on Thai banknotes.",
      },
      {
        id: "offset",
        label: "The year count",
        text: "The year number runs 543 ahead of the Gregorian year.",
      },
      {
        id: "place",
        label: "Where it is used",
        text: "One Southeast Asian kingdom prints this year on ID cards, beside the Gregorian date.",
      },
    ],
    reveal: {
      nativeName: "Thai Buddhist calendar (พุทธศักราช, Phutthasakkarat)",
      counts:
        "Years count from the Buddha's parinirvana, 543 BCE, so 2569 BE is 2026 CE. The year still turns on 1 January.",
      offset: "Gregorian year + 543 = BE year.",
      usedBy:
        "Thailand: ID cards, newspapers, school records and official forms print the Buddhist year, usually next to the Gregorian date.",
      tell: "Thai digits, a year 543 ahead of ours, and day/month/year order.",
    },
  },
  {
    id: "persian-transcript",
    calendarId: "persian",
    document: "university transcript · registrar's office",
    display: "۱۴۰۴/۰۸/۱۱",
    transliteration: "1404 / 08 / 11",
    footnote: "student no. 4011-88 · page 1 of 2",
    iso: "2025-11-02",
    gregorian: "2 November 2025",
    icuCalendar: "persian",
    calendarYear: 1404,
    hints: [
      {
        id: "digits",
        label: "The digits",
        text: "۱ ۴ ۸ are Persian numerals, the Eastern Arabic-Indic shapes used in Iran.",
      },
      {
        id: "offset",
        label: "The year count",
        text: "The year number is 621 behind the Gregorian one, and the year turns at the March equinox.",
      },
      {
        id: "place",
        label: "Where it is used",
        text: "The official calendar of Iran and Afghanistan; Nowruz is its New Year.",
      },
    ],
    reveal: {
      nativeName:
        "Solar Hijri calendar (گاه‌شماری هجری خورشیدی), the Persian calendar",
      counts:
        "It counts from the Hijra in 622 CE like the Islamic calendar, but follows the sun: the year begins at the March equinox, so the months stay in their seasons.",
      offset:
        "Gregorian year − 621 = Solar Hijri year for dates after Nowruz; before it, subtract 622.",
      usedBy:
        "Iran and Afghanistan. The same year count marks Kurdish Newroz, and Tajikistan uses it for some official purposes.",
      tell: "Persian digits, a year near 1400, year/month/day order, months like Aban or Farvardin.",
    },
  },
  {
    id: "islamic-marriage",
    calendarId: "islamic",
    document: "marriage certificate · sharia court",
    display: "١٥/١٢/١٤٤٧",
    transliteration: "15 / 12 / 1447",
    footnote: "registry 44 · certified copy",
    iso: "2026-06-01",
    gregorian: "1 June 2026",
    icuCalendar: "islamic-umalqura",
    calendarYear: 1447,
    hints: [
      {
        id: "digits",
        label: "The digits",
        text: "١٥ and ١٤٤٧ use Arabic-Indic numerals, the shapes of the eastern Arab world.",
      },
      {
        id: "offset",
        label: "The year count",
        text: "The year number is about 578 behind the Gregorian one; a year here lasts 354 or 355 days.",
      },
      {
        id: "place",
        label: "Where it is used",
        text: "Saudi Arabia's official calendar: a month begins when the crescent is sighted.",
      },
    ],
    reveal: {
      nativeName:
        "Islamic calendar (التقويم الهجري, Hijri); Saudi Arabia counts the Umm al-Qura variant",
      counts:
        "Years count from the Hijra, Muhammad's move to Medina in 622 CE. A year is twelve lunar months of 29 or 30 days, eleven days shorter than a solar year.",
      offset:
        "Gregorian year − 622 ≈ Hijri year; the Islamic year moves eleven days earlier every solar year.",
      usedBy:
        "Religious dates across the Muslim world, and the official calendar of Saudi Arabia and several Gulf states.",
      tell: "Arabic-Indic digits, a year near 1447, months like Dhu al-Hijjah or Ramadan.",
    },
  },
  {
    id: "minguo-registration",
    calendarId: "minguo",
    document: "household registration transcript · district office",
    display: "113.09.17",
    transliteration: "113 . 09 . 17",
    footnote: "issued 17.09.113 · 2 pages",
    iso: "2024-09-17",
    gregorian: "17 September 2024",
    icuCalendar: "roc",
    calendarYear: 113,
    hints: [
      {
        id: "digits",
        label: "The digits",
        text: "The digits are Latin, but the year has only three of them.",
      },
      {
        id: "offset",
        label: "The year count",
        text: "The count starts in 1912: add 1911 to reach the Gregorian year.",
      },
      {
        id: "place",
        label: "Where it is used",
        text: "An island state that still calls itself the Republic of China.",
      },
    ],
    reveal: {
      nativeName: "Minguo calendar (民國紀年), the Republic of China calendar",
      counts:
        "Year 1 is 1912, the year the Republic of China was founded, so the count runs 1911 behind the Gregorian one.",
      offset: "Gregorian year − 1911 = Minguo year.",
      usedBy:
        "Taiwan: ID cards, driving licences, tax forms and school records. North Korea's Juche calendar uses the same epoch, so Juche 114 is also 2025.",
      tell: "Latin digits with a three-digit year, year.month.day order, a year exactly 1911 less than ours.",
    },
  },
  {
    id: "ethiopic-certificate",
    calendarId: "ethiopic",
    document: "school leaving certificate · kebele office",
    display: "12 ግንቦት 2017",
    transliteration: "12 Genbot 2017",
    footnote: "grade 12 · serial 0431",
    iso: "2025-05-20",
    gregorian: "20 May 2025",
    icuCalendar: "ethiopic",
    calendarYear: 2017,
    hints: [
      {
        id: "digits",
        label: "The digits",
        text: "ግንቦት is written in the Ethiopic script and is the ninth month of its year.",
      },
      {
        id: "offset",
        label: "The year count",
        text: "The year number runs seven to eight behind the Gregorian one, and the year starts in September.",
      },
      {
        id: "place",
        label: "Where it is used",
        text: "A country in the Horn of Africa with a 13-month calendar of its own.",
      },
    ],
    reveal: {
      nativeName: "Ethiopic calendar (ዓመተ ምሕረት, Amete Mihret)",
      counts:
        "Years count from the Incarnation, 8 CE: twelve months of 30 days plus a short 13th, with the new year on 11 or 12 September.",
      offset:
        "Gregorian year − 7 = Ethiopic year after 11 September; before it, subtract 8.",
      usedBy:
        "Ethiopia and Eritrea, and the Ethiopian Orthodox Church. Ethiopia celebrated its year 2000 on 11 September 2007.",
      tell: "Ethiopic month names, a year about eight behind, day-month-year order.",
    },
  },
  {
    id: "hebrew-invitation",
    calendarId: "hebrew",
    document: "wedding invitation · printed in Jerusalem",
    display: "ט״ז בניסן תשפ״ו",
    transliteration: "16 Nisan 5786",
    footnote: "chuppah at 18:30 · please reply",
    iso: "2026-04-03",
    gregorian: "3 April 2026",
    icuCalendar: "hebrew",
    calendarYear: 5786,
    hints: [
      {
        id: "digits",
        label: "The digits",
        text: "ט״ז is not a word: Hebrew letters double as numerals, ט = 9 and ז = 7, so 16.",
      },
      {
        id: "offset",
        label: "The year count",
        text: "The count begins 3761 years before the common era.",
      },
      {
        id: "place",
        label: "Where it is used",
        text: "The lunisolar calendar that fixes Passover and Yom Kippur.",
      },
    ],
    reveal: {
      nativeName: "Hebrew calendar (הַלּוּחַ הָעִבְרִי)",
      counts:
        "Years count from the creation of the world, 3761 BCE. Months are lunar; a 13th month is added seven times in every 19 years so the festivals keep their season.",
      offset:
        "Gregorian year + 3760 = Hebrew year, or + 3761 between the Jewish new year and 31 December.",
      usedBy:
        "Israel for religious life and on many official documents; Jewish communities worldwide for the holidays.",
      tell: "Hebrew letters used as numerals, a year in the 5780s, months like Nisan or Tishrei.",
    },
  },
  {
    id: "japanese-residence",
    calendarId: "japanese",
    document: "residence card · municipal office",
    display: "令和7年1月9日",
    transliteration: "Reiwa 7, month 1, day 9",
    footnote: "no. 27-0311 · valid to 令和12年",
    iso: "2025-01-09",
    gregorian: "9 January 2025",
    icuCalendar: "japanese",
    calendarYear: 7,
    hints: [
      {
        id: "digits",
        label: "The digits",
        text: "年, 月 and 日 are the kanji for year, month and day.",
      },
      {
        id: "offset",
        label: "The year count",
        text: "The year number restarts with every emperor; this era began on 1 May 2019.",
      },
      {
        id: "place",
        label: "Where it is used",
        text: "Official forms there still print the era year, usually beside the Gregorian date.",
      },
    ],
    reveal: {
      nativeName:
        "Japanese era calendar (元号, gengō); the current era is Reiwa (令和)",
      counts:
        "Each emperor's reign is a numbered era. Reiwa 1 began on 1 May 2019, so Reiwa 7 is 2025; the era year runs alongside the Gregorian date.",
      offset:
        "Reiwa year + 2018 = Gregorian year (Heisei year + 1988, Shōwa year + 1925).",
      usedBy:
        "Japan: residence cards, driving licences, official notices and newspapers, almost always with the Gregorian date beside it.",
      tell: "Kanji, a very small year number, and an era name.",
    },
  },
  {
    id: "coptic-calendar-page",
    calendarId: "coptic",
    document: "church calendar page · parish in Cairo",
    display: "١٢ بشنس ١٧٤١",
    transliteration: "12 Bashans 1741",
    footnote: "synaxarion · week 36",
    iso: "2025-05-20",
    gregorian: "20 May 2025",
    icuCalendar: "coptic",
    calendarYear: 1741,
    hints: [
      {
        id: "digits",
        label: "The digits",
        text: "The digits are Arabic-Indic, but بشنس is not one of the Islamic months.",
      },
      {
        id: "offset",
        label: "The year count",
        text: "The count starts in 284 CE, the first year of an emperor's persecution.",
      },
      {
        id: "place",
        label: "Where it is used",
        text: "The calendar of a church in Egypt, whose Christmas falls on 7 January.",
      },
    ],
    reveal: {
      nativeName: "Coptic calendar (Anno Martyrum, the era of the martyrs)",
      counts:
        "Years count from 284 CE, the accession of Diocletian, whose persecution the church remembers. Twelve months of 30 days plus a short 13th.",
      offset:
        "Gregorian year − 284 = Coptic year before 11 September; after it, subtract 283.",
      usedBy:
        "The Coptic Orthodox Church in Egypt: Christmas is 29 Koiak, which falls on 7 January.",
      tell: "A year near 1740 with Arabic-Indic digits, and month names like Bashans or Koiak that are not Islamic months.",
    },
  },
  {
    id: "saka-dateline",
    calendarId: "saka",
    document: "radio dateline · national broadcaster",
    display: "६ माघ १९४७ शक",
    transliteration: "6 Magha 1947 Saka",
    footnote: "news bulletin · 09:00 IST",
    iso: "2026-01-26",
    gregorian: "26 January 2026",
    icuCalendar: "indian",
    calendarYear: 1947,
    hints: [
      {
        id: "digits",
        label: "The digits",
        text: "६ and १९४७ are Devanagari numerals.",
      },
      {
        id: "offset",
        label: "The year count",
        text: "The year number is 78 behind the Gregorian one, and the year starts on 22 March.",
      },
      {
        id: "place",
        label: "Where it is used",
        text: "The official calendar of a South Asian republic, adopted in 1957.",
      },
    ],
    reveal: {
      nativeName: "Indian national calendar (Saka, शक संवत्)",
      counts:
        "Years count from 78 CE, the start of the Saka era; the year begins on 22 March, or 21 March in a leap year.",
      offset:
        "Gregorian year − 78 = Saka year after 22 March; before it, subtract 79.",
      usedBy:
        "India, next to the Gregorian calendar: All India Radio datelines, the Gazette of India, and government invitations.",
      tell: "Devanagari digits, a year 78 behind, months like Magha or Vaisakha.",
    },
  },
  {
    id: "mayan-stela",
    calendarId: "mayan",
    document: "museum label · carved stela",
    display: "13.0.14.3.13",
    transliteration: "13 baktun · 0 katun · 14 tun · 3 winal · 13 k'in",
    footnote: "stela 4, south face · limestone",
    iso: "2026-12-21",
    gregorian: "21 December 2026",
    icuCalendar: null,
    calendarYear: 13,
    hints: [
      {
        id: "digits",
        label: "The digits",
        text: "Five numbers separated by dots, counting in twenties (and in eighteens in one place).",
      },
      {
        id: "offset",
        label: "The year count",
        text: "The last great cycle ended on 21 December 2012, when the count read 13.0.0.0.0.",
      },
      {
        id: "place",
        label: "Where it is used",
        text: "Carved on stelae in Mexico, Guatemala, Belize and Honduras.",
      },
    ],
    reveal: {
      nativeName: "Mayan Long Count",
      counts:
        "Days count from a mythological start in 3114 BCE: 1 k'in (day), 20 k'in = 1 winal, 18 winal = 1 tun, 20 tun = 1 katun, 20 katun = 1 baktun. 13.0.0.0.0 was 21 December 2012.",
      offset:
        "Each day adds one k'in to the last number: 21 December 2026 is 13.0.14.3.13.",
      usedBy:
        "Carved on Maya monuments in Mexico, Guatemala, Belize and Honduras; highland Maya daykeepers still keep the 260-day tzolk'in count.",
      tell: "Five dot-separated numbers, a leading 13, and one place where the count steps by 18 instead of 20.",
    },
  },
];
