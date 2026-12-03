-- CreateTable
CREATE TABLE "SystemSetting" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "systemName" TEXT NOT NULL DEFAULT 'Commission Portal',
    "iconLetter" TEXT NOT NULL DEFAULT 'C',
    "iconBgColor" TEXT NOT NULL DEFAULT '#16a34a',
    "primaryColor" TEXT NOT NULL DEFAULT '#0f4c81',
    "accentColor" TEXT NOT NULL DEFAULT '#0ea5e9',
    "defaultTheme" TEXT NOT NULL DEFAULT 'light',
    "allowDataSubmission" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "updatedBy" TEXT,

    CONSTRAINT "SystemSetting_pkey" PRIMARY KEY ("id")
);
