import { TRPCError } from "@trpc/server";

import { z } from "zod";
import { baseProcedure, createTRPCRouter } from "../init";

import toml from "toml";
import fs from "node:fs";

import prisma from "@/lib/prisma";

import { dataTypes, columnTypes } from "@/components/campaign/data/columns";
import { convertByDataType } from "@/types/dataTypes";

import type { DataType } from "@/types/types";

import { authorizeLoggedIn, authorizeCampaign } from "@/auth/auth";

export const appRouter = createTRPCRouter({
  campaigns: baseProcedure.query(async ({ ctx }) => {
    authorizeLoggedIn(ctx.session);

    const c = await prisma.campaign.findMany({
      where: {
        email: ctx.session?.user?.email || "",
      },
    });
    return c;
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
    const curryboInterface = fs.readFileSync("currybo/interface.toml", "utf8");
    const interf = toml.parse(curryboInterface);
    return interf;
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
});

// export type definition of API
export type AppRouter = typeof appRouter;
