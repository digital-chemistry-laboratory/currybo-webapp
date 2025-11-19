/*
  Warnings:

  - You are about to drop the column `measurements` on the `Campaign` table. All the data in the column will be lost.
  - You are about to drop the column `objectives` on the `Campaign` table. All the data in the column will be lost.
  - You are about to drop the column `options` on the `Campaign` table. All the data in the column will be lost.
  - You are about to drop the column `campaignId` on the `Column` table. All the data in the column will be lost.
  - Added the required column `runId` to the `Column` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name` to the `Run` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Column" DROP CONSTRAINT "Column_campaignId_fkey";

-- AlterTable
ALTER TABLE "Campaign" DROP COLUMN "measurements",
DROP COLUMN "objectives",
DROP COLUMN "options";

-- AlterTable
ALTER TABLE "Column" DROP COLUMN "campaignId",
ADD COLUMN     "runId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "Run" ADD COLUMN     "name" TEXT NOT NULL,
ALTER COLUMN "results" SET DEFAULT '{}';

-- AddForeignKey
ALTER TABLE "Column" ADD CONSTRAINT "Column_runId_fkey" FOREIGN KEY ("runId") REFERENCES "Run"("id") ON DELETE CASCADE ON UPDATE CASCADE;
