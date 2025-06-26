-- AlterTable
ALTER TABLE "Campaign" ADD COLUMN     "objectives" JSONB NOT NULL DEFAULT '[]';
