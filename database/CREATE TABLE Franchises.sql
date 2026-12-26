-- Create the Franchises table. into this table we will store the franchises that will be managed by the application. 
-- Each franchise can have multiple branches, and each branch can have multiple products. 
-- The franchises table will also store the year the franchise was founded and the name of the owner.
CREATE TABLE Franchises (
    FranchiseID INT IDENTITY(1,1),
    FranchiseName NVARCHAR(160) NOT NULL,
    FoundedYear INT CHECK (FoundedYear BETWEEN 1800 AND 2026),
    OwnerName NVARCHAR(160)
    CONSTRAINT PK_Franchises PRIMARY KEY (FranchiseID),
    CONSTRAINT UQ_FranchiseName_OwnerName UNIQUE (FranchiseName, OwnerName)
);

-- Create the Roles table. This table will store the different roles that users can have in the application.
-- Each role will have a unique name.
CREATE TABLE Roles (
    RoleID INT IDENTITY(1,1),
    RoleName NVARCHAR(160) NOT NULL,
    CONSTRAINT PK_Roles PRIMARY KEY (RoleID),
    CONSTRAINT UQ_RoleName UNIQUE (RoleName)
);

-- Create the Permissions table. This table will store the different permissions that can be assigned to roles.
CREATE TABLE Permissions (
    PermissionID INT  IDENTITY(1,1),
    PermissionName NVARCHAR(160) NOT NULL,
    Description NVARCHAR(255),
    CONSTRAINT PK_Permissions PRIMARY KEY (PermissionID),
    CONSTRAINT UQ_Permissions_PermissionName UNIQUE (PermissionName)
);

-- Create the RolePermissions table. This table will store the many-to-many relationship between roles and permissions.
CREATE TABLE RolePermissions (
    RoleID INT NOT NULL,
    PermissionID INT NOT NULL,
    CONSTRAINT PK_RolePermissions PRIMARY KEY (RoleID, PermissionID),
    CONSTRAINT FK_RolePermissions_Roles FOREIGN KEY (RoleID) REFERENCES Roles(RoleID) ON DELETE CASCADE,
    CONSTRAINT FK_RolePermissions_Permissions FOREIGN KEY (PermissionID) REFERENCES Permissions(PermissionID) ON DELETE CASCADE
);

-- Create the Users table. This table will store the users of the application.
-- Each user will have a role and can be associated with a franchise.
CREATE TABLE Users (
    UserID INT IDENTITY(1,1),
    RoleID INT NOT NULL,
    Username NVARCHAR(160) NOT NULL,
    PasswordHash NVARCHAR(255) NOT NULL,
    Email NVARCHAR(255) NOT NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    IsActive BIT NOT NULL DEFAULT 1,
    FranchiseID INT,
    CONSTRAINT PK_Users PRIMARY KEY (UserID),
    CONSTRAINT UQ_Users_Username UNIQUE (Username),
    CONSTRAINT UQ_Users_Email UNIQUE (Email),
    CONSTRAINT FK_Users_Roles FOREIGN KEY (RoleID) REFERENCES Roles(RoleID) ON DELETE NO ACTION,
    CONSTRAINT FK_Users_Franchises FOREIGN KEY (FranchiseID) REFERENCES Franchises(FranchiseID) ON DELETE NO ACTION
);

-- Create the Branches table. This table will store the branches of each franchise.
CREATE TABLE Branches (
    BranchID INT IDENTITY(1,1),
    BranchName NVARCHAR(160) NOT NULL,
    FranchiseID INT NOT NULL,
    Address NVARCHAR(255),
    City NVARCHAR(100),
    State NVARCHAR(100),
    ZipCode NVARCHAR(20),
    CONSTRAINT PK_Branches PRIMARY KEY (BranchID),
    CONSTRAINT FK_Branches_Franchises FOREIGN KEY (FranchiseID) REFERENCES Franchises(FranchiseID) ON DELETE NO ACTION
);

-- Create the BranchesAccess table. This table will store the access levels of users to different branches.
CREATE TABLE BranchesAccess (
    BranchAccessID INT IDENTITY(1,1),
    UserID INT NOT NULL,
    BranchID INT NOT NULL,
    AccessLevel NVARCHAR(50) NOT NULL,
    CONSTRAINT PK_BranchesAccess PRIMARY KEY (BranchAccessID),
    CONSTRAINT CK_BranchesAccess_AccessLevel CHECK (AccessLevel IN ('Read', 'Write', 'Admin')),
    CONSTRAINT UQ_BranchesAccess_User_Branch UNIQUE (UserID, BranchID),
    CONSTRAINT FK_BranchesAccess_Users FOREIGN KEY (UserID) REFERENCES Users(UserID) ON DELETE CASCADE,
    CONSTRAINT FK_BranchesAccess_Branches FOREIGN KEY (BranchID) REFERENCES Branches(BranchID) ON DELETE NO ACTION
);

-- Create the Products table. This table will store the products available in each branch.
CREATE TABLE Products (
    ProductID INT IDENTITY(1,1),
    ProductName NVARCHAR(160) NOT NULL,
    Price DECIMAL(18, 2) NOT NULL,
    StockQuantity INT NOT NULL DEFAULT 0,
    BranchID INT NOT NULL,
    UpdatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT CK_Products_Price CHECK (Price >= 0),
    CONSTRAINT CK_Products_StockQuantity CHECK (StockQuantity >= 0),
    CONSTRAINT PK_Products PRIMARY KEY (ProductID),
    CONSTRAINT FK_Products_Branches FOREIGN KEY (BranchID) REFERENCES Branches(BranchID) ON DELETE NO ACTION
);

-- Create an index on the BranchID column in the Products table to improve query performance when filtering products by branch.
CREATE INDEX IX_Products_BranchID ON Products(BranchID);

