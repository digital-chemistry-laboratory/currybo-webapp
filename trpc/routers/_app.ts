import { TRPCError } from "@trpc/server";

import { z } from "zod";
import { baseProcedure, createTRPCRouter } from "../init";

import toml from "toml";
import fs from "node:fs";

import prisma from "@/lib/prisma";

import { getCommand } from "@/utils/cli";

import { convertByDataType } from "@/types/dataTypes";

import { authorizeLoggedIn, authorizeCampaign } from "@/auth/auth";
import type { DataType, Objective, ObjectiveParams } from "@/types/types";
import type { CurryboInterface } from "@/types/currybo-interface";
import { warn } from "node:console";

export const dataTypes = ["SMILES", "SCALAR"] as const;
export const columnTypes = ["SUBSTRATE", "CONDITION", "OUTPUT"] as const;

const getCurryboInterface = async () => {
  const curryboInterface = fs.readFileSync("currybo/interface.toml", "utf8");
  return toml.parse(curryboInterface);
};

export const appRouter = createTRPCRouter({
  getCampaigns: baseProcedure.query(async ({ ctx }) => {
    authorizeLoggedIn(ctx.session);

    return await prisma.campaign.findMany({
      where: {
        email: ctx.session?.user?.email || "",
      },
    });
  }),
  getCampaign: baseProcedure
    .input(
      z.object({
        id: z.number().gt(0).int(),
      }),
    )
    .query(async ({ input, ctx }) => {
      const { id } = input;

      const campaign = await prisma.campaign.findUnique({
        where: {
          id,
        },
        include: {
          columns: true,
        },
      });

      if (campaign === null)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "This campaign was not found",
        });

      authorizeCampaign(campaign, ctx.session);

      return campaign;
    }),
  createCampaign: baseProcedure
    .input(
      z.object({
        name: z.string().nonempty(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const { name } = input;

      authorizeLoggedIn(ctx.session);

      const campaign = await prisma.campaign.create({
        data: {
          name,
          email: ctx.session?.user?.email || "",
        },
      });

      return campaign;
    }),
  deleteCampaign: baseProcedure
    .input(
      z.object({
        id: z.number().gt(0).int(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const { id } = input;

      const campaign = await prisma.campaign.findUnique({
        where: {
          id,
        },
      });

      if (!campaign)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "This campaign was not found",
        });

      authorizeCampaign(campaign, ctx.session, true);

      await prisma.campaign.delete({
        where: {
          id,
        },
      });

      return {
        status: "OK",
      };
    }),
  getInterface: baseProcedure.query(async () => {
    const schema: CurryboInterface = await getCurryboInterface();
    return schema;
  }),
  addColumn: baseProcedure
    .input(
      z.object({
        campaignId: z.number().gt(0).int(),
        name: z.string().nonempty(),
        columnType: z.enum(columnTypes),
        dataType: z.enum(dataTypes),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const { campaignId, name, columnType, dataType } = input;

      const campaign = await prisma.campaign.findUnique({
        where: {
          id: campaignId,
        },
      });

      if (!campaign)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "This campaign was not found",
        });

      authorizeCampaign(campaign, ctx.session);

      if (!columnTypes.includes(columnType))
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "This column type is invalid",
        });
      if (!dataTypes.includes(dataType))
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "This data type is invalid",
        });

      await prisma.column.create({
        data: {
          name,
          columnType,
          dataType,
          campaignId,
        },
      });

      return {
        status: "OK",
      };
    }),
  deleteColumn: baseProcedure
    .input(
      z.object({
        id: z.number().gt(0).int(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const { id } = input;

      const column = await prisma.column.findUnique({
        where: {
          id: id,
        },
        include: {
          campaign: true,
        },
      });

      if (!column)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "This column was not found",
        });

      authorizeCampaign(column.campaign, ctx.session);

      await prisma.column.delete({
        where: {
          id,
        },
      });

      return {
        status: "OK",
      };
    }),
  addOptions: baseProcedure
    .input(
      z.object({
        campaignId: z.number().gt(0).int(),
        options: z.record(z.string().array()),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const { campaignId, options } = input;

      const campaign = await prisma.campaign.findUnique({
        where: {
          id: campaignId,
        },
        include: {
          columns: true,
        },
      });

      if (!campaign)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "This campaign was not found",
        });

      authorizeCampaign(campaign, ctx.session);

      const getType = (columnId: number): DataType => {
        const matches = campaign.columns.filter((c) => c.id === columnId);
        return matches[0]?.dataType || "SMILES";
      };

      const optionsArr = Object.keys(options).map((k) => ({
        columnId: Number(k),
        values: convertByDataType(
          options[k].filter((v) => v !== ""),
          getType(Number(k)),
        ),
      }));

      await prisma.campaign.update({
        where: {
          id: campaignId,
        },
        data: {
          options: optionsArr,
        },
      });

      return {
        status: "OK",
      };
    }),
  addMeasurements: baseProcedure
    .input(
      z.object({
        campaignId: z.number().gt(0).int(),
        measurements: z.record(z.string().array()),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const { campaignId, measurements } = input;

      const campaign = await prisma.campaign.findUnique({
        where: {
          id: campaignId,
        },
        include: {
          columns: true,
        },
      });

      if (!campaign)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "This campaign was not found",
        });

      authorizeCampaign(campaign, ctx.session);

      const asMatrix = Object.keys(measurements).map((m) =>
        measurements[m].filter((v) => v !== ""),
      );
      const allSameLength = asMatrix.every(
        (m) => m.length === asMatrix[0].length,
      );

      if (!allSameLength)
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "All measurement columns must be the same length",
        });

      const getType = (columnId: number): DataType => {
        const matches = campaign.columns.filter((c) => c.id === columnId);
        return matches[0]?.dataType || "SMILES";
      };

      const measurementsArr = Object.keys(measurements).map((k) => ({
        columnId: Number(k),
        values: convertByDataType(
          measurements[k].filter((v) => v !== ""),
          getType(Number(k)),
        ),
      }));

      await prisma.campaign.update({
        where: {
          id: campaignId,
        },
        data: {
          measurements: measurementsArr,
        },
      });

      return {
        status: "OK",
      };
    }),
  addObjective: baseProcedure
    .input(
      z.object({
        columnId: z.number().gt(0).int(),
        options: z.custom<ObjectiveParams[]>(async (val: ObjectiveParams[]) => {
          const schema = await getCurryboInterface();
          const objectives = schema.objectives;

          return val.every(
            (ele) =>
              Object.keys(objectives.keys).includes(ele.option) &&
              typeof ele.value === objectives.keys[ele.option],
          );
        }),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const { columnId, options } = input;

      const column = await prisma.column.findUnique({
        where: {
          id: columnId,
        },
        include: {
          campaign: true,
        },
      });

      if (!column)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "This column was not found",
        });

      authorizeCampaign(column.campaign, ctx.session);

      const objective = {
        columnId,
        params: options,
      };

      const optionKeys = options.map((o) => o.option);

      if (optionKeys.length !== new Set(optionKeys).size)
        throw new TRPCError({
          code: "BAD_REQUEST",
          message:
            "You cannot define an objective twice for the same parameter",
        });

      const objectives = [...column.campaign.objectives, objective];

      await prisma.campaign.update({
        where: {
          id: column.campaign.id,
        },
        data: {
          objectives,
        },
      });

      return {
        status: "OK",
      };
    }),
  deleteObjective: baseProcedure
    .input(
      z.object({
        columnId: z.number().gt(0).int(),
        optionIndex: z.number().gte(0).int(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const { columnId, optionIndex } = input;

      const column = await prisma.column.findUnique({
        where: {
          id: columnId,
        },
        include: {
          campaign: true,
        },
      });

      if (!column)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "This column was not found",
        });

      authorizeCampaign(column.campaign, ctx.session);

      const objectives = column.campaign.objectives.filter(
        (_, i) => i !== optionIndex,
      );

      await prisma.campaign.update({
        where: {
          id: column.campaign.id,
        },
        data: {
          objectives,
        },
      });

      return {
        status: "OK",
      };
    }),
  runBO: baseProcedure
    .input(
      z.object({
        campaignId: z.number().gt(0).int(),
        params: z.any(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const { campaignId, params } = input;

      const config = await getCurryboInterface();

      const campaign = await prisma.campaign.findUnique({
        where: {
          id: campaignId,
        },
        include: {
          columns: true,
        },
      });

      if (campaign === null)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "This campaign was not found",
        });

      authorizeCampaign(campaign, ctx.session);

      const csv = `${campaign.columns.map((c) => c.name).join(",")}

      `;

      const command = getCommand(config, params, campaign);

      return {
        status: "OK",
      };
    }),
});

// export type definition of API
export type AppRouter = typeof appRouter;
