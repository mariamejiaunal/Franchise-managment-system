--i'm incorporating teh roles and the various hierarchies into the application.
INSERT INTO Roles (RoleName) VALUES ('Admin'), ('Manager'), ('Cashier');

--Description an diferents permissions for each role.
INSERT INTO Permissions (PermissionName, Description) VALUES
('Franchises.Read', 'View Franchise records'),
('Franchises.Write', 'Create or update franchises'),
('Branches.Read', 'View branch details'),
('Products.Read', 'View branch inventory'),
('Products.UpdateStock', 'Adjust product stock and prices');

--Fictitious franchises created for the test.
INSERT INTO Franchises (FranchiseName, FoundedYear, OwnerName) VALUES
('Tech Solutions', 2010, 'Alice Johnson'),
('Green Grocers', 2015, 'Bob Smith'),
('Fashion Hub', 2018, 'Cathy Lee');

-- Initial data for the test. Evey one has a different role and access to different branches.
INSERT INTO Users (RoleID, Username, PasswordHash, Email, IsActive,FranchiseID) VALUES 
(1, 'admin_system', 'HASH_PLACEHOLDER_ADMIN', 'admin@franchises.local', 1, NULL),
(2, 'manager_tech', 'HASH_PLACEHOLDER_MANAGER', 'manager@techsolutions.local', 1, 1),
(2, 'manager_grocers', 'HASH_PLACEHOLDER_MANAGER', 'manager@greengrocers.local', 1, 2),
(2, 'manager_fashion', 'HASH_PLACEHOLDER_MANAGER', 'manager@fashionhub.local', 1, 3),
(3, 'cashier_tech', 'HASH_PLACEHOLDER_CASHIER', 'cashier@techsolutions.local', 1, 1);

-- Initial data for the branches. 
INSERT INTO Branches (BranchName,FranchiseID, Address,City, State, ZipCode) VALUES
('Tech Solutions Downtown', 1, '123 Tech St', 'Techville', 'TX', '75001'),
('Green Grocers Uptown', 2, '456 Green Ave', 'Greenville', 'CA', '90210'),
('Fashion Hub Central', 3, '789 Fashion Blvd', 'Fashion City', 'NY', '10001'),
('Tech Solutions Suburb', 1, '321 Tech Lane', 'Techville', 'TX', '75002'),
('Green Grocers Eastside', 2, '654 Green St', 'Greenville', 'CA', '90211'),
('Fashion Hub Westside', 3, '987 Fashion Rd', 'Fashion City', 'NY', '10002');

-- Initial data for the branches access. Each user has different access levels to different branches.
INSERT INTO BranchesAccess (UserID, BranchID, AccessLevel) VALUES
(2, 1, 'Admin'),
(2, 4, 'Write'),
(3, 2, 'Write'),
(3, 5, 'Read'),
(4, 3, 'Admin'),
(4, 6, 'Read'),
(5, 1, 'Write');

-- Fictitious stock list for each franchise and branch. Each product is associated with a specific branch.
INSERT INTO Products (ProductName, Price, StockQuantity, BranchID) VALUES
('Laptop', 20629900.00, 10, 1),
('Smartphone', 1699900.00, 20, 1),
('Organic Apples', 9.50, 100, 2),
('Bananas', 673.20, 150, 2),
('Jeans', 64995.00, 50, 3),
('T-Shirts', 19995.00, 100, 3),
('Headphones', 1649900.00, 30, 4),
('Monitor', 355700.00, 15, 4),
('Oranges', 7.09, 80, 5),
('Grapes', 33.80, 60, 5),
('Dresses', 79995.00, 40, 6),
('Jackets', 164995.00, 25, 6);