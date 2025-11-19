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
export type CampaignWithRunsAndColumns = Prisma.CampaignGetPayload<{
  include: {
    runs: {
      include: {
        columns: true;
      };
    };
    users: {
      include: {
        user: {
          select: {
            firstName: true;
            lastName: true;
            email: true;
          };
        };
      };
    };
    owner: {
      select: {
        email: true;
      };
    };
  };
}>;
export type RunWithColumns = Prisma.RunGetPayload<{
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

export type DataType = "SCALAR" | "SMILES" | "ARRAY";
export type ColumnType = "SUBSTRATE" | "CONDITION" | "TARGET";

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

export interface Point {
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

export interface Results {
  estimated_current_optimum: {
    point: {
      [key: string]: string;
    };
    value: {
      [key: string]: string;
    };
  };
  next_points: Point[];
}

declare global {
  namespace PrismaJson {
    type JsonOptions = Options[];
    type JsonObjectives = Objective[];
    type JsonResults = Results;
  }
}
