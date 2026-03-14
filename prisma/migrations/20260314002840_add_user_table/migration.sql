-- CreateTable
CREATE TABLE "TUser" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "username" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "employeeId" TEXT,
    "role" TEXT NOT NULL DEFAULT 'user',
    "status" INTEGER NOT NULL DEFAULT 1,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "TUser_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "TEmployee" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "TUser_username_key" ON "TUser"("username");

-- CreateIndex
CREATE UNIQUE INDEX "TUser_employeeId_key" ON "TUser"("employeeId");
