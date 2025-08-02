/*
  Warnings:

  - The values [OUTPUT] on the enum `ColumnType` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "ColumnType_new" AS ENUM ('SUBSTRATE', 'CONDITION', 'TARGET');
ALTER TABLE "Column" ALTER COLUMN "columnType" TYPE "ColumnType_new" USING ("columnType"::text::"ColumnType_new");
ALTER TYPE "ColumnType" RENAME TO "ColumnType_old";
ALTER TYPE "ColumnType_new" RENAME TO "ColumnType";
DROP TYPE "ColumnType_old";
COMMIT;

-- AlterEnum
ALTER TYPE "DataType" ADD VALUE 'ARRAY';
