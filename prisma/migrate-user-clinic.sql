CREATE TABLE IF NOT EXISTS "user_clinic" (
  "userId" TEXT NOT NULL,
  "clinicId" TEXT NOT NULL,
  CONSTRAINT "user_clinic_pkey" PRIMARY KEY ("userId", "clinicId")
);

INSERT INTO "user_clinic" ("userId", "clinicId")
SELECT "id", "clinicId"
FROM "user"
WHERE "clinicId" IS NOT NULL
ON CONFLICT ("userId", "clinicId") DO NOTHING;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_name = 'user' AND column_name = 'clinicId'
  ) THEN
    ALTER TABLE "user" DROP CONSTRAINT IF EXISTS "user_clinicId_fkey";
    ALTER TABLE "user" DROP COLUMN "clinicId";
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'user_clinic_userId_fkey'
  ) THEN
    ALTER TABLE "user_clinic"
      ADD CONSTRAINT "user_clinic_userId_fkey"
      FOREIGN KEY ("userId") REFERENCES "user"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'user_clinic_clinicId_fkey'
  ) THEN
    ALTER TABLE "user_clinic"
      ADD CONSTRAINT "user_clinic_clinicId_fkey"
      FOREIGN KEY ("clinicId") REFERENCES "clinic"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS "user_clinic_clinicId_idx" ON "user_clinic"("clinicId");
