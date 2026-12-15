-- The old "expected" fingerprint was, after a completed renewal, the certificate in use.
ALTER TABLE "Certificate" RENAME COLUMN "expectedFingerprint" TO "currentFingerprint";
ALTER TABLE "Certificate" ADD COLUMN "newFingerprint" TEXT NOT NULL DEFAULT '';
