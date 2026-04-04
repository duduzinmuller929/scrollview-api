-- AlterTable
ALTER TABLE "plans" ADD COLUMN "features" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
