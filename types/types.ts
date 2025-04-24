import { Prisma, Campaign as PrismaCampaign } from "@prisma/client";

export interface User {
  email: string;
  firstName: string;
  lastName: string;
  campaigns?: UsersOnCampaigns[];
  ownedCampaigns?: Campaign[];
}

// export interface Campaign {
//   id: number;
//   name: string;
//   createdAt: Date;
//   owner?: User;
//   email: string;
//   users?: UsersOnCampaigns[];
//   columns: Column[];
//   options: Options[];
//   measurements: Options[];
// }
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

declare global {
  namespace PrismaJson {
    type JsonOptions = Options[];
  }
}
