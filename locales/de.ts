export default {
  login: "Einloggen",
  logout: "Ausloggen",
  skipToMain: "Navigation überspringen",
  main: "Startseite",
  username: "Benutzername",
  password: "Passwort",
  signIn: "Anmelden",
  docs: "Dokumentation",
  colorScheme: "Farbschema",
  system: "System",
  light: "Hell",
  dark: "Dunkel",

  substrate: "Substrat",
  base: "Base",
  fluoride: "Fluorid",
  yield: "Ausbeute",

  campaigns: "Kampagnen",
  createCampaign: "Kampagne Erstellen",
  createCampaignDesc:
    'Eine Kampagne ist ein "Projekt", welches aus Datensatz und Optionen besteht',
  campaignName: "Name der Kampagne",
  borylation: "Borylierung",
  deleteCampaign: "Kampagne Löschen",
  campaignSelection: "Kampagne Auswählen",
  search: "Suche...",

  defineColumns: "Parameter definieren",
  defineColumnsDescription: "blubb",
  columnNamePlaceholder: "Katalysator",
  SUBSTRATE: "Substrat",
  CONDITION: "Bedingungen",
  OUTPUT: "Ausgabe",
  SMILES: "SMILES",
  SCALAR: "Skalar",
  name: "Name",
  columnType: "Parametertyp",
  dataType: "Datentyp",
  columns: "parameter",

  campaignSettings: "Einstellungen für diese Kampagne",
  campaignSettingsDescription: "blubb",

  defineOptions: "Optionen definieren",
  defineOptionsDescription:
    "Schreibe jede Option für einen Parametertypen auf eine separate Zeile",
  optionsPlaceholder: "Daten hier eingeben",
  save: "Speichern",
  manual: "Manuell",
  csvImport: "CSV-Import",

  defineMeasurements: "Messungen definieren",
  defineMeasurementsDescription:
    "Definiere hier deine (bereits gemessenen) Messungen. Achte darauf, dass jeder Parameter die gleiche Anzahl von Werten (Zeilen) hat. Jede Zeilennummer entspricht einer Messung über die Parameter.",
  measurementsPlaceholder: "Daten hier eingeben",

  selectColumn: "Parameter Auswählen",
  objectivesPlaceholder: "Objektiv Auswählen",
  maximize: "Maximieren",
  lower_bound: "Untere Schranke",
  upper_bound: "Obere Schranke",
  threshold: "Schwellenwert",
  stagingChanges: "Auszuführende Objektiv-Konfiguration für Parameter {column}",
  submitOrDelete:
    "Bitte speichere oder lösche die Optionen hier, um den Parameter zu ändern",
  defineObjectives: "Objektive definieren",
  defineObjectivesDescription:
    "Objektive definieren, nach was CurryBO optimieren soll. Objektive werden in der von dir festgelegten Reihenfolge angewandt.",
  option: "Option",
  key: "Name",
  value: "Wert",

  advancedOptions: "Erweiterte Optionen",
  runBO: "CurryBO Ausführen",
} as const;
