import { Prisma, Campaign as PrismaCampaign } from "@prisma/client";

import type { ObjectivesKeys } from "./currybo-interface";

export interface User {
  email: string;
  firstName: string;
  lastName: string;
  campaigns?: UsersOnCampaigns[];
  ownedCampaigns?: Campaign[];
}

export type Campaign = PrismaCampaign;
export type CampaignWithColumns = Prisma.CampaignGetPayload<{
  include: {
    columns: true;
  };
}>;

export interface UsersOnCampaigns {
  user?: User;
  campaign?: Campaign;
}

export interface Column {
  id: number;
  name: string;
  dataType: DataType;
  columnType: ColumnType;
  campaign?: Campaign;
}

export type DataType = "SCALAR" | "SMILES";
export type ColumnType = "SUBSTRATE" | "CONDITION" | "OUTPUT";

export interface Options {
  columnId: number;
  values: string[] | number[];
}

export interface Objective {
  columnId: number;
  params: ObjectiveParams[];
}

export interface ObjectiveParams {
  option: keyof ObjectivesKeys;
  value: string | boolean | number;
}

export interface Result {
  point: {
    [key: string]: string;
  };
  value: {
    [key: string]: {
      mean: number;
      stdev: number;
    };
  };
}

declare global {
  namespace PrismaJson {
    type JsonOptions = Options[];
    type JsonObjectives = Objective[];
    type Reuslts = Result[];
  }
}
