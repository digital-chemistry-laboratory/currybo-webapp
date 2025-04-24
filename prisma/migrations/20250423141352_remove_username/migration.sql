/*
  Warnings:

  - You are about to drop the column `username` on the `Campaign` table. All the data in the column will be lost.
  - The primary key for the `User` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `username` on the `User` table. All the data in the column will be lost.
  - The primary key for the `UsersOnCampaigns` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `username` on the `UsersOnCampaigns` table. All the data in the column will be lost.
  - Added the required column `email` to the `Campaign` table without a default value. This is not possible if the table is not empty.
  - Added the required column `email` to the `UsersOnCampaigns` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Campaign" DROP CONSTRAINT "Campaign_username_fkey";

-- DropForeignKey
ALTER TABLE "UsersOnCampaigns" DROP CONSTRAINT "UsersOnCampaigns_username_fkey";

-- AlterTable
ALTER TABLE "Campaign" DROP COLUMN "username",
ADD COLUMN     "email" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "User" DROP CONSTRAINT "User_pkey",
DROP COLUMN "username",
ADD CONSTRAINT "User_pkey" PRIMARY KEY ("email");

-- AlterTable
ALTER TABLE "UsersOnCampaigns" DROP CONSTRAINT "UsersOnCampaigns_pkey",
DROP COLUMN "username",
ADD COLUMN     "email" TEXT NOT NULL,
ADD CONSTRAINT "UsersOnCampaigns_pkey" PRIMARY KEY ("email", "campaignId");

-- AddForeignKey
ALTER TABLE "Campaign" ADD CONSTRAINT "Campaign_email_fkey" FOREIGN KEY ("email") REFERENCES "User"("email") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UsersOnCampaigns" ADD CONSTRAINT "UsersOnCampaigns_email_fkey" FOREIGN KEY ("email") REFERENCES "User"("email") ON DELETE CASCADE ON UPDATE CASCADE;
