-- CreateTable
CREATE TABLE "Certificate" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "commonName" TEXT NOT NULL,
    "expiresOn" TEXT NOT NULL,
    "dcvOn" TEXT,
    "lifetimeRule" TEXT NOT NULL DEFAULT 'auto',
    "windowDays" INTEGER NOT NULL DEFAULT 30,
    "expectedFingerprint" TEXT NOT NULL DEFAULT '',
    "notes" TEXT NOT NULL DEFAULT '',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Device" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "certificateId" INTEGER NOT NULL,
    "client" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "host" TEXT NOT NULL DEFAULT '',
    "port" INTEGER NOT NULL DEFAULT 443,
    "steps" TEXT NOT NULL DEFAULT '',
    "owner" TEXT NOT NULL DEFAULT '',
    "checkedAt" DATETIME,
    "checkStatus" TEXT,
    "checkNotAfter" TEXT,
    "checkFingerprint" TEXT,
    "checkSubject" TEXT,
    "checkError" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Device_certificateId_fkey" FOREIGN KEY ("certificateId") REFERENCES "Certificate" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Installation" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "certificateId" INTEGER NOT NULL,
    "deviceId" INTEGER,
    "cycle" TEXT NOT NULL,
    "installedOn" TEXT NOT NULL,
    "client" TEXT NOT NULL,
    "deviceName" TEXT NOT NULL,
    "endpoint" TEXT NOT NULL DEFAULT '',
    "commonName" TEXT NOT NULL,
    "owner" TEXT NOT NULL DEFAULT '',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Installation_certificateId_fkey" FOREIGN KEY ("certificateId") REFERENCES "Certificate" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "Installation_installedOn_idx" ON "Installation"("installedOn");

-- CreateIndex
CREATE UNIQUE INDEX "Installation_deviceId_cycle_key" ON "Installation"("deviceId", "cycle");
