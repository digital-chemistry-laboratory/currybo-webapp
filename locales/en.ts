export default {
  login: "Login",
  logout: "Logout",
  skipToMain: "Skip to Main",
  main: "Home",
  username: "Username",
  password: "Password",
  signIn: "Sign In",
  docs: "Docs",
  colorScheme: "Color Scheme",
  system: "System",
  light: "Light",
  dark: "Dark",

  substrate: "Substrate",
  base: "Base",
  fluoride: "Fluoride",
  yield: "Yield",

  campaigns: "Campaigns",
  createCampaign: "Create Campaign",
  createCampaignDesc:
    'A campaign is a "Project" that comprises of a data set and possible future combinations.',
  campaignName: "Campaign Name",
  borylation: "Borylation",
  deleteCampaign: "Delete Campaign",

  defineColumns: "Define Parameters",
  defineColumnsDescription: "blubb",
  columnNamePlaceholder: "Catalyst",
  SUBSTRATE: "Substrate",
  CONDITION: "Condition",
  OUTPUT: "Output",
  SMILES: "SMILES",
  SCALAR: "Scalar",
  name: "Name",
  columnType: "Parameter Type",
  dataType: "Data Type",
  columns: "Parameters",

  defineOptions: "Define Options",
  defineOptionsDescription:
    "Enter each option for a parameter type on a separate line.",
  optionsPlaceholder: "enter Data here",
  save: "Save",

  defineMeasurements: "Define Measurement",
  defineMeasurementsDescription:
    "Define your (already measured) measurements here. Make sure that each parameter has the same number of values (lines). Each line number corresponds to one measurement over the parameters.",
  measurementsPlaceholder: "enter Data here",
} as const;
