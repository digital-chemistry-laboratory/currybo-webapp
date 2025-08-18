import { TRPCError } from "@trpc/server";

import { z } from "zod";
import { baseProcedure, createTRPCRouter } from "../init";

import toml from "toml";
import fs from "node:fs";
import path from "path";

import prisma from "@/lib/prisma";

import { getCommand } from "@/utils/cli";

import { convertByDataType } from "@/types/dataTypes";

import { authorizeLoggedIn, authorizeCampaign } from "@/auth/auth";
import type {
  DataType,
  Objective,
  ObjectiveParams,
  Options,
} from "@/types/types";
import type { CurryboInterface } from "@/types/currybo-interface";
import { warn } from "node:console";
import { getKeys } from "@/utils/helpers";
import { getFilePath } from "@/utils/fs";

import { promisify } from "util";
import { EditRunName } from "@/components/campaign/editRunName";
const exec = promisify(require("child_process").exec);

export const dataTypes = ["SMILES", "SCALAR", "ARRAY"] as const;
export const columnTypes = ["SUBSTRATE", "CONDITION", "TARGET"] as const;

const getCurryboInterface = async () => {
  const curryboInterface = fs.readFileSync("currybo/interface.toml", "utf8");
  return toml.parse(curryboInterface);
};

export const appRouter = createTRPCRouter({
  getCampaigns: baseProcedure.query(async ({ ctx }) => {
    authorizeLoggedIn(ctx.session);

    return await prisma.campaign.findMany({
      where: {
        OR: [
          {
            email: ctx.session?.user?.email || "",
          },
          {
            users: {
              some: {
                email: ctx.session?.user?.email || "",
              },
            },
          },
        ],
      },
      include: {
        owner: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
          },
        },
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
          runs: {
            include: {
              columns: true,
            },
            orderBy: { id: "asc" },
          },
          users: {
            include: {
              user: {
                select: {
                  firstName: true,
                  lastName: true,
                  email: true,
                },
              },
            },
          },
          owner: {
            select: {
              email: true,
            },
          },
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
          runs: {
            create: {
              name: "Initial Run",
            },
          },
        },
      });

      fs.mkdir(
        `${process.cwd()}/data/currybo_cli_files/${campaign.id}`,
        { recursive: true },
        (err) => {
          if (err) throw err;
        },
      );

      return campaign;
    }),
  editCampaign: baseProcedure
    .input(
      z.object({
        id: z.number().gt(0).int(),
        name: z.string().nonempty(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const { id, name } = input;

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

      await prisma.campaign.update({
        where: {
          id,
        },
        data: {
          name,
        },
      });

      return {
        status: "OK",
      };
    }),
  addUser: baseProcedure
    .input(
      z.object({
        campaignId: z.number().gt(0),
        email: z.string().email(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const { campaignId, email } = input;

      const campaign = await prisma.campaign.findUnique({
        where: {
          id: campaignId,
        },
        include: {
          users: true,
        },
      });

      if (!campaign)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "This campaign was not found",
        });

      authorizeCampaign(campaign, ctx.session, true);

      if (campaign.users.map((u) => u.email).includes(email))
        throw new TRPCError({
          code: "CONFLICT",
          message: "This user is already allowed to access this campagin",
        });

      const user = await prisma.user.findUnique({
        where: {
          email,
        },
      });

      if (!user)
        throw new TRPCError({
          code: "NOT_FOUND",
          message:
            "This user was not found. They have to log in first in order to get added to a campaign",
        });

      await prisma.usersOnCampaigns.create({
        data: {
          email,
          campaignId,
        },
      });

      return {
        status: "OK",
      };
    }),
  deleteUser: baseProcedure
    .input(
      z.object({
        campaignId: z.number().gt(0),
        email: z.string().email(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const { campaignId, email } = input;

      const campaign = await prisma.campaign.findUnique({
        where: {
          id: campaignId,
        },
        include: {
          users: true,
        },
      });

      if (!campaign)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "This campaign was not found",
        });

      authorizeCampaign(campaign, ctx.session, true);

      if (!campaign.users.map((u) => u.email).includes(email))
        throw new TRPCError({
          code: "CONFLICT",
          message: "This user is not part of this campaign",
        });

      await prisma.usersOnCampaigns.delete({
        where: {
          email_campaignId: {
            email,
            campaignId,
          },
        },
      });

      return {
        status: "OK",
      };
    }),
  editRunName: baseProcedure
    .input(
      z.object({
        runId: z.number().positive(),
        name: z.string().nonempty(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const { runId, name } = input;

      const run = await prisma.run.findUnique({
        where: {
          id: runId,
        },
        include: {
          campaign: true,
        },
      });

      if (!run)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "This run was not found",
        });

      authorizeCampaign(run.campaign, ctx.session, false);

      await prisma.run.update({
        where: {
          id: runId,
        },
        data: {
          name,
        },
      });

      return {
        status: "OK",
      };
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
        runId: z.number().gt(0).int(),
        name: z.string().nonempty(),
        columnType: z.enum(columnTypes),
        dataType: z.enum(dataTypes),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const { runId, name, columnType, dataType } = input;

      const run = await prisma.run.findUnique({
        where: {
          id: runId,
        },
        include: {
          campaign: true,
        },
      });

      if (!run)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "This run was not found",
        });

      authorizeCampaign(run.campaign, ctx.session);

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
          runId,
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
          run: {
            include: {
              campaign: true,
            },
          },
        },
      });

      if (!column)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "This column was not found",
        });

      authorizeCampaign(column.run.campaign, ctx.session);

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
        runId: z.number().gt(0).int(),
        options: z.record(z.string().array()),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const { runId, options } = input;

      const run = await prisma.run.findUnique({
        where: {
          id: runId,
        },
        include: {
          columns: true,
          campaign: true,
        },
      });

      if (!run)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "This run was not found",
        });

      authorizeCampaign(run.campaign, ctx.session);

      const getType = (columnId: number): DataType => {
        const matches = run.columns.filter((c) => c.id === columnId);
        return matches[0]?.dataType || "SMILES";
      };

      const optionsArr = Object.keys(options).map((k) => ({
        columnId: Number(k),
        values: convertByDataType(
          [...new Set(options[k])]
            .filter((v) => v !== "")
            .toSorted((a, b) =>
              a.replace(/^.+;/, "") > b.replace(/^.+;/, "") ? 1 : -1,
            ),
          getType(Number(k)),
        ),
      }));

      await prisma.run.update({
        where: {
          id: runId,
        },
        data: {
          options: optionsArr,
        },
      });

      /*
       * Save these options to a currybo options file
       */
      const filename = `options_run-${run.id}.csv`;
      const path = `${process.cwd()}/data/currybo_cli_files/${run.campaign.id}/${filename}`;
      const header = optionsArr
        .map((option) => {
          const column = run.columns.find(
            (c) => c.id === Number(option.columnId),
          );
          if (!column)
            throw new TRPCError({
              code: "BAD_REQUEST",
              message: `No column with the id ${option.columnId} was found`,
            });
          return column.name;
        })
        .join(",");
      const maxLength = optionsArr.reduce(
        (acc, val) => (val.values.length > acc ? val.values.length : acc),
        0,
      );
      const content = Array(maxLength)
        .fill(0)
        .map((_, i) =>
          optionsArr
            .map((option) => (i < option.values.length ? option.values[i] : ""))
            .join(","),
        )
        .join("\n");
      const csvData = header + "\n" + content + "\n";
      fs.writeFile(path, csvData, (err) => {
        if (err) {
          throw err;
        }
      });

      return {
        status: "OK",
      };
    }),
  addMeasurements: baseProcedure
    .input(
      z.object({
        runId: z.number().gt(0).int(),
        measurements: z.record(z.string().array()),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const { runId, measurements } = input;

      const run = await prisma.run.findUnique({
        where: {
          id: runId,
        },
        include: {
          columns: true,
          campaign: true,
        },
      });

      if (!run)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "This run was not found",
        });

      authorizeCampaign(run.campaign, ctx.session);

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
        const matches = run.columns.filter((c) => c.id === columnId);
        return matches[0]?.dataType || "SMILES";
      };

      const measurementsArr = Object.keys(measurements).map((k) => ({
        columnId: Number(k),
        values: measurements[k].filter((v) => v !== ""),
      }));

      await prisma.run.update({
        where: {
          id: runId,
        },
        data: {
          measurements: measurementsArr,
        },
      });

      /*
       * Save these measurements to a currybo data file
       */
      const filename = `data_run-${run.id}.csv`;
      const path = `${process.cwd()}/data/currybo_cli_files/${run.campaign.id}/${filename}`;
      const header = measurementsArr
        .map((measurement) => {
          const column = run.columns.find(
            (c) => c.id === Number(measurement.columnId),
          );
          if (!column)
            throw new TRPCError({
              code: "BAD_REQUEST",
              message: `No column with the id ${measurement.columnId} was found`,
            });
          return column.name;
        })
        .join(",");
      const maxLength = measurementsArr[0].values.length;
      const content = Array(maxLength)
        .fill(0)
        .map((_, i) =>
          measurementsArr.map((measurement) => measurement.values[i]).join(","),
        )
        .join("\n");
      const csvData = header + "\n" + content + "\n";
      fs.writeFile(path, csvData, (err) => {
        if (err) {
          throw err;
        }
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
          run: {
            include: {
              campaign: true,
            },
          },
        },
      });

      if (!column)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "This column was not found",
        });

      authorizeCampaign(column.run.campaign, ctx.session);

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

      const objectives = [...column.run.objectives, objective];

      await prisma.run.update({
        where: {
          id: column.run.id,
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
          run: {
            include: {
              campaign: true,
            },
          },
        },
      });

      if (!column)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "This column was not found",
        });

      authorizeCampaign(column.run.campaign, ctx.session);

      const objectives = column.run.objectives.filter(
        (_, i) => i !== optionIndex,
      );

      await prisma.run.update({
        where: {
          id: column.run.id,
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
        runId: z.number().gt(0).int(),
        params: z.any(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const { runId, params } = input;

      const config = await getCurryboInterface();

      const run = await prisma.run.findUnique({
        where: {
          id: runId,
        },
        include: {
          columns: true,
          campaign: {
            include: {
              runs: true,
            },
          },
        },
      });

      if (run === null)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "This run was not found",
        });

      authorizeCampaign(run.campaign, ctx.session);

      const filePath = {
        data: `${process.cwd()}/data/currybo_cli_files/${run.campaign.id}/data_run-${run.id}.csv`,
        options: `${process.cwd()}/data/currybo_cli_files/${run.campaign.id}/options_run-${run.id}.csv`,
      };

      const command = getCommand(config, params, run, filePath, true);
      const res = await exec(command);

      if (res.stderr) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: `CurryBO threw an error:\n\n ${res.stderr}`,
        });
      }

      const json = res.stdout;
      const parsed = JSON.parse(json);

      await prisma.run.update({
        where: {
          id: run.id,
        },
        data: {
          results: parsed,
        },
      });

      /*
       * We already create a new run and copy all the data from the previous
       * run over, such that the user can continue from before.
       *
       * This also means that all the json fields need updated columnId values for the newly
       * created columns
       */
      const new_run = await prisma.run.create({
        data: {
          campaignId: run.campaign.id,
          name: `Run ${run.campaign.runs.length + 1}`,
          columns: {
            create: run.columns.map((c) => ({
              name: c.name,
              columnType: c.columnType,
              dataType: c.dataType,
            })),
          },
          parentId: run.id,
        },
        include: {
          columns: true,
        },
      });

      interface MappingType {
        [key: string]: number;
      }
      const columnMapping: MappingType = run.columns.reduce(
        (acc, val, i) => ({ ...acc, [val.id]: new_run.columns[i].id }),
        {},
      );
      const optionsWithNewColumns = run.options.map((option) => ({
        columnId: columnMapping[option.columnId],
        values: [...option.values],
      })) as Options[];
      const measurementsWithNewColumns = run.measurements.map(
        (measurement) => ({
          columnId: columnMapping[measurement.columnId],
          values: [...measurement.values],
        }),
      ) as Options[];
      const objectivesWithNewColumns = run.objectives.map((objective) => ({
        columnId: columnMapping[objective.columnId],
        params: [...objective.params],
      })) as Objective[];

      await prisma.run.update({
        where: {
          id: new_run.id,
        },
        data: {
          options: optionsWithNewColumns,
          measurements: measurementsWithNewColumns,
          objectives: objectivesWithNewColumns,
        },
      });

      /*
       * This means that we also need to copy the currybo files
       */
      const files = ["data", "options"] as const;
      files.forEach((t) => {
        fs.cp(
          getFilePath(t, run.campaign.id, run.id),
          getFilePath(t, run.campaign.id, new_run.id),
          (err) => {
            if (err) {
              throw err;
            }
          },
        );
      });

      return {
        status: "OK",
      };
    }),
  getPythonLibraries: baseProcedure.query(async () => {
    type entryType = {
      version: string;
      wheelUrl: string;
      tarballUrl: string | null;
      lastModified: Date;
    };
    type resType = { currybo: entryType[]; currybo_benchmarks: entryType[] };

    const inputs = ["currybo", "currybo_benchmarks"] as const;

    const res = inputs.reduce((acc, val) => {
      const filePath = path.join(process.cwd(), "data", "lib");
      const files: string[] = fs
        .readdirSync(filePath)
        .filter((file) => file.includes(`${val}-`))
        .toSorted((a, b) =>
          a.replace(/^[a-z_]*\-/, "") > b.replace(/^[a-z_]*\-/, "") ? 1 : -1,
        )
        .reverse();
      const whlFiles = files.filter((f) => f.includes(".whl"));

      const r = whlFiles.map((file) => {
        const stats = fs.statSync(path.join(filePath, file));
        const tarballFilename =
          file.split("-").slice(0, 2).join("-") + ".tar.gz";

        return {
          version: file.split("-")[1],
          wheelUrl: `${process.env.AUTH_URL || "http://localhost:3000"}/api/lib/${file}`,
          tarballUrl: files.includes(tarballFilename)
            ? `${process.env.AUTH_URL || "http://localhost:3000"}/api/lib/${tarballFilename}`
            : null,
          lastModified: stats.mtime,
        };
      });

      return { ...acc, [val]: r } as resType;
    }, {}) as resType;

    return res;
  }),
});

// export type definition of API
export type AppRouter = typeof appRouter;
