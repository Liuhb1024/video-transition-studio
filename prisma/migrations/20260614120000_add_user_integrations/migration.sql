CREATE TABLE "user_integrations" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "dmx_api_key_enc" TEXT,
    "dmx_base_url" TEXT,
    "cos_secret_id_enc" TEXT,
    "cos_secret_key_enc" TEXT,
    "cos_bucket" TEXT,
    "cos_region" TEXT DEFAULT 'ap-guangzhou',
    "cos_prefix" TEXT,
    "cos_cdn_domain" TEXT,
    "use_own_cos" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_integrations_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "user_integrations_user_id_key" ON "user_integrations"("user_id");

ALTER TABLE "user_integrations" ADD CONSTRAINT "user_integrations_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
