using System.ComponentModel.DataAnnotations; // Bring validation attributes.
using System.ComponentModel.DataAnnotations.Schema; // Bring Table and Column mapping attributes.

// Domain entities avoiding name collisions.
namespace FranchiseManagement.Api.Models;

// Like table Franchises in the database.
[Table("Franchises")]
public class Franchise
{
    [Key] // Primary key column.
    [Column("FranchiseID")] // Matches FranchiseID in SQL Server.
    public int Id { get; set; } // PK (Primary Key).

    [Column("FranchiseName")] // Matches FranchiseName in SQL Server.
    public string Name { get; set; } = string.Empty; // Initialised to empty string to avoid null reference warnings.

    [Column("FoundedYear")] // Optional founding year from the SQL table.
    public int? FoundedYear { get; set; }

    [Column("OwnerName")] // Optional owner name from the SQL table.
    public string? OwnerName { get; set; }

    public ICollection<Branch> Branches { get; set; } = new List<Branch>(); // One-to-many navigation list, initialised empty to avoid warnings.
}