-- CreateEnum
CREATE TYPE "ModelType" AS ENUM ('VIDEO', 'LLM', 'VLM', 'IMAGE', 'MOCK');

-- AlterTable
ALTER TABLE "assets" ADD COLUMN     "source_asset_id" TEXT;

-- AlterTable
ALTER TABLE "generation_tasks" ADD COLUMN     "external_task_id" TEXT;

-- AlterTable
ALTER TABLE "model_configs" ADD COLUMN     "call_count" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "default_params" JSONB NOT NULL DEFAULT '{}',
ADD COLUMN     "description" TEXT,
ADD COLUMN     "failure_count" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "success_count" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "type" "ModelType" NOT NULL DEFAULT 'MOCK';
