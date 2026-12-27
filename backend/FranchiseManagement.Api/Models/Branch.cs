using System.ComponentModel.DataAnnotations; // Bring validation attributes.
using System.ComponentModel.DataAnnotations.Schema; // Bring Table and Column mapping attributes.

// Domain entities avoiding name collisions.
namespace FranchiseManagement.Api.Models;

// Like table Branches in the database.
[Table("Branches")]
public class Branch
{
    [Key] // Primary key column.
    [Column("BranchID")] // Matches BranchID in SQL Server.
    public int Id { get; set; } // PK (Primary Key).

    [Column("FranchiseID")] // Matches FranchiseID foreign key in SQL Server.
    public int FranchiseId { get; set; } // FK (Foreign Key) to Franchises.

    [Column("BranchName")] // Matches BranchName in SQL Server.
    public string Name { get; set; } = string.Empty; // Initialised to empty string to avoid null reference warnings.

    [Column("Address")] // Optional street address from SQL Server.
    public string? Address { get; set; }

    [Column("City")] // Optional city from SQL Server.
    public string? City { get; set; }

    [Column("State")] // Optional state/region from SQL Server.
    public string? State { get; set; }

    [Column("ZipCode")] // Optional postal code from SQL Server.
    public string? ZipCode { get; set; }

    public Franchise? Franchise { get; set; } // Parent franchise; may be null when not loaded.
    public ICollection<Product> Products { get; set; } = new List<Product>(); // Products inside this branch, initialised empty.
}