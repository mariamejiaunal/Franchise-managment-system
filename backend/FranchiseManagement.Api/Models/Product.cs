using System.ComponentModel.DataAnnotations; // Bring validation attributes.
using System.ComponentModel.DataAnnotations.Schema; // Bring Table and Column mapping attributes.

// Domain entities avoiding name collisions.
namespace FranchiseManagement.Api.Models;

// Like table Products in the database.
[Table("Products")]
public class Product
{
    [Key] // Primary key column.
    [Column("ProductID")] // Matches ProductID in SQL Server.
    public int Id { get; set; } // PK (Primary Key).

    [Column("BranchID")] // Matches BranchID foreign key in SQL Server.
    public int BranchId { get; set; } // FK (Foreign Key) to Branches.

    [Column("ProductName")] // Matches ProductName in SQL Server.
    public string Name { get; set; } = string.Empty; // Initialised to empty string to avoid null reference warnings.

    [Column("Price")] // Matches Price (DECIMAL(18, 2)) in SQL Server.
    public decimal Price { get; set; }

    [Column("StockQuantity")] // Matches StockQuantity in SQL Server so EF does not query Stock.
    public int Stock { get; set; } // Current units available in inventory.

    [Column("UpdatedAt")] // Matches UpdatedAt (DATETIME2) in SQL Server.
    public DateTime UpdatedAt { get; set; }

    public Branch? Branch { get; set; } // Parent branch; may be null when not loaded.
}