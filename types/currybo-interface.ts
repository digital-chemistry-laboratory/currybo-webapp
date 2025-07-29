/*
 * This file was generated using the scripts/currybo-types-generator.ts script.
 * Do not modify this file manually.
 */

export interface CurryboInterface {
  name:               string;
  desc:               string;
  dataset:            BatchSize;
  data:               Data;
  options:            Data;
  "not-enhanced":     JSON;
  input:              Input;
  output:             Input;
  "w-columns":        Input;
  objectives:         Objectives;
  seed:               BatchSize;
  "initial-seed":     BatchSize;
  budget:             BatchSize;
  jobs:               BatchSize;
  workers:            BatchSize;
  samples:            BatchSize;
  surrogate:          Acquisition;
  kernel:             Acquisition;
  likelihood:         Acquisition;
  "x-utility":        Acquisition;
  "w-utility":        Acquisition;
  utility:            Acquisition;
  acquisition:        Acquisition;
  aggregation:        Acquisition;
  "x-utility-kwargs": Acquisition;
  "w-utility-kwargs": Acquisition;
  "utility-kwargs":   Acquisition;
  "batch-size":       BatchSize;
  "batch-strategy":   Acquisition;
  "qpo-num-samples":  BatchSize;
  verbose:            JSON;
  silent:             JSON;
  json:               JSON;
}

export interface Acquisition {
  arg:      string;
  name:     string;
  type:     Type;
  help:     string;
  default:  string;
  choices?: string[];
  comp:     Comp;
  advanced: boolean;
  docs?:    string;
}

export enum Comp {
  Keyval = "keyval",
  Select = "select",
}

export enum Type {
  Str = "str",
}

export interface BatchSize {
  arg:        string;
  name:       string;
  type?:      string;
  help:       string;
  default?:   number;
  comp:       string;
  advanced?:  boolean;
  docs?:      string;
  omit_web?:  boolean;
  omit_core?: boolean;
  choices?:   string[];
  nargs?:     string;
  omit_bm?:   boolean;
}

export interface Data {
  arg:  string;
  name: string;
  help: string;
  type: Type;
  comp: string;
}

export interface Input {
  arg:     string;
  name:    string;
  help:    string;
  default: any[];
  nargs:   string;
  comp:    Comp;
  keys:    InputKeys;
}

export interface InputKeys {
  name: string;
  type: string;
}

export interface JSON {
  arg:        string;
  name:       string;
  help:       string;
  action:     string;
  default:    boolean;
  omit_web:   boolean;
  omit_core?: boolean;
  comp?:      string;
  omit_bm?:   boolean;
}

export interface Objectives {
  arg:     string;
  name:    string;
  help:    string;
  defalut: any[];
  nargs:   string;
  comp:    Comp;
  keys:    ObjectivesKeys;
}

export interface ObjectivesKeys {
  abs_threshold: string;
  upper_bound:   string;
  lower_bound:   string;
  maximize:      string;
}
