/**
 * The answer space: calendars a document can be dated in. The list is
 * deliberately wider than the ten rounds so the reveal teaches the neighbours
 * too (Minguo vs Juche, Islamic vs Solar Hijri, Hebrew vs Coptic).
 */
type CalendarFamily = "solar" | "lunar" | "lunisolar" | "era" | "cycle";

export type CalendarEntry = {
  id: string;
  label: string;
  /** Spellings a player may type instead of the label. */
  aliases: string[];
  family: CalendarFamily;
};

export const CALENDARS: readonly CalendarEntry[] = [
  {
    id: "gregorian",
    label: "Gregorian",
    aliases: ["gregorian", "gregory", "ce", "common era", "ad"],
    family: "solar",
  },
  {
    id: "julian",
    label: "Julian",
    aliases: ["julian", "old style", "os"],
    family: "solar",
  },
  {
    id: "islamic",
    label: "Islamic (Hijri, lunar)",
    aliases: [
      "islamic",
      "hijri",
      "hijra",
      "muslim",
      "umm al qura",
      "umm al-qura",
    ],
    family: "lunar",
  },
  {
    id: "persian",
    label: "Solar Hijri (Persian)",
    aliases: ["persian", "solar hijri", "iranian", "shamsi", "nowruz"],
    family: "solar",
  },
  {
    id: "hebrew",
    label: "Hebrew",
    aliases: ["hebrew", "jewish", "ivrit", "judaic"],
    family: "lunisolar",
  },
  {
    id: "coptic",
    label: "Coptic",
    aliases: ["coptic", "anno martyrum", "era of the martyrs"],
    family: "solar",
  },
  {
    id: "ethiopic",
    label: "Ethiopic",
    aliases: ["ethiopic", "ethiopian", "amete mihret", "ge ez", "eritrean"],
    family: "solar",
  },
  {
    id: "thai",
    label: "Thai Buddhist (BE)",
    aliases: [
      "thai",
      "buddhist",
      "thai buddhist",
      "phutthasakkarat",
      "buddhist era",
    ],
    family: "solar",
  },
  {
    id: "saka",
    label: "Indian national (Saka)",
    aliases: ["saka", "indian national", "shaka", "indian"],
    family: "solar",
  },
  {
    id: "minguo",
    label: "Minguo (Republic of China)",
    aliases: ["minguo", "roc", "taiwan", "taiwanese", "republic of china"],
    family: "solar",
  },
  {
    id: "juche",
    label: "Juche (North Korea)",
    aliases: ["juche", "north korean", "dprk"],
    family: "solar",
  },
  {
    id: "japanese",
    label: "Japanese era (Reiwa, Heisei)",
    aliases: ["japanese", "japan", "reiwa", "heisei", "showa", "gengo", "era"],
    family: "era",
  },
  {
    id: "chinese",
    label: "Chinese lunisolar",
    aliases: ["chinese", "lunisolar", "agricultural", "han"],
    family: "lunisolar",
  },
  {
    id: "dangi",
    label: "Korean Dangi",
    aliases: ["dangi", "korean", "tanggun", "tangun"],
    family: "lunisolar",
  },
  {
    id: "mayan",
    label: "Mayan Long Count",
    aliases: ["mayan", "maya", "long count", "mesoamerican"],
    family: "cycle",
  },
  {
    id: "french",
    label: "French Republican",
    aliases: ["french republican", "republican", "revolutionary", "an"],
    family: "solar",
  },
  {
    id: "bengali",
    label: "Bengali (Bangla)",
    aliases: ["bengali", "bangla", "bangladeshi"],
    family: "solar",
  },
  {
    id: "vikram",
    label: "Vikram Samvat",
    aliases: ["vikram", "samvat", "nepali", "nepalese", "hindu"],
    family: "lunisolar",
  },
];

export function calendarById(id: string): CalendarEntry | undefined {
  return CALENDARS.find((c) => c.id === id);
}
