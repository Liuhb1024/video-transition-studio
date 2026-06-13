-- CreateTable
CREATE TABLE "prompt_assets" (
    "id" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "tags" JSONB NOT NULL DEFAULT '[]',
    "title" TEXT NOT NULL,
    "promptZh" TEXT NOT NULL,
    "promptEn" TEXT,
    "description" TEXT,
    "difficulty" TEXT NOT NULL DEFAULT 'medium',
    "source" TEXT,
    "referenceUrl" TEXT,
    "usageCount" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "prompt_assets_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "prompt_assets_category_isActive_idx" ON "prompt_assets"("category", "isActive");

-- CreateIndex
CREATE INDEX "prompt_assets_difficulty_idx" ON "prompt_assets"("difficulty");

-- CreateIndex
CREATE UNIQUE INDEX "prompt_assets_title_category_key" ON "prompt_assets"("title", "category");
