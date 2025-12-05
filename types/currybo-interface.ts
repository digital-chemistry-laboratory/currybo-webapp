/*
 * This file was generated using the scripts/currybo-types-generator.ts script.
 * Do not modify this file manually.
 */

export interface CurryboInterface {
  name:                              string;
  desc:                              string;
  dataset:                           BatchSize;
  measurements:                      Measurements;
  options:                           Measurements;
  "not-enhanced":                    JSON;
  conditions:                        Conditions;
  substrates:                        Conditions;
  targets:                           Conditions;
  objectives:                        Objectives;
  "final-objective":                 BatchSize;
  "smoothing-factor":                BatchSize;
  "use-botier-for-single-objective": UseBotierForSingleObjective;
  seed:                              BatchSize;
  "initial-seed":                    BatchSize;
  budget:                            BatchSize;
  jobs:                              BatchSize;
  workers:                           BatchSize;
  samples:                           BatchSize;
  surrogate:                         Acquisition;
  "surrogate-kwargs":                Acquisition;
  kernel:                            Acquisition;
  likelihood:                        Acquisition;
  "x-utility":                       Acquisition;
  "x-utility-kwargs":                Acquisition;
  "w-utility":                       Acquisition;
  "w-utility-kwargs":                Acquisition;
  utility:                           Acquisition;
  "utility-kwargs":                  Acquisition;
  acquisition:                       Acquisition;
  aggregation:                       Acquisition;
  "aggregation-kwargs":              Acquisition;
  "batch-size":                      BatchSize;
  "batch-strategy":                  Acquisition;
  "qpo-num-samples":                 BatchSize;
  verbose:                           JSON;
  silent:                            JSON;
  json:                              JSON;
  "output-dir":                      Output;
  "output-filename":                 Output;
}

export interface Acquisition {
  arg:      string;
  name:     string;
  type:     Type;
  help:     string;
  default:  string;
  choices?: string[];
  comp:     AcquisitionComp;
  advanced: boolean;
  docs?:    string;
}

export enum AcquisitionComp {
  Keyval = "keyval",
  Select = "select",
}

export enum Type {
  Float = "float",
  Int = "int",
  Str = "str",
}

export interface BatchSize {
  arg:        string;
  name:       string;
  type?:      Type;
  help:       string;
  default?:   number;
  comp:       BatchSizeComp;
  advanced?:  boolean;
  docs?:      string;
  omit_web?:  boolean;
  omit_core?: boolean;
  choices?:   string[];
  nargs?:     string;
  omit_bm?:   boolean;
}

export enum BatchSizeComp {
  ListNumberInput = "list<numberInput>",
  NumberInput = "numberInput",
  Select = "select",
}

export interface Conditions {
  arg:     string;
  name:    string;
  help:    string;
  default: any[];
  nargs:   string;
  comp:    AcquisitionComp;
  omit_bm: boolean;
  keys:    ConditionsKeys;
}

export interface ConditionsKeys {
  name: string;
  type: string;
}

export interface JSON {
  arg:        string;
  name:       string;
  help:       string;
  action:     string;
  default:    boolean;
  omit_core?: boolean;
  omit_web:   boolean;
  omit_bm?:   boolean;
  comp?:      string;
}

export interface Measurements {
  arg:      string;
  name:     string;
  help:     string;
  type:     Type;
  comp:     string;
  omit_bm?: boolean;
}

export interface Objectives {
  arg:     string;
  name:    string;
  help:    string;
  defalut: any[];
  nargs:   string;
  comp:    AcquisitionComp;
  keys:    ObjectivesKeys;
}

export interface ObjectivesKeys {
  rel_threshold: string;
  abs_threshold: string;
  upper_bound:   string;
  lower_bound:   string;
  maximize:      string;
}

export interface Output {
  arg:       string;
  name:      string;
  help:      string;
  default:   string;
  omit_web?: boolean;
  omit_core: boolean;
  omti_web?: boolean;
}

export interface UseBotierForSingleObjective {
  arg:      string;
  name:     string;
  help:     string;
  action:   string;
  default:  boolean;
  comp:     string;
  advanced: boolean;
}
