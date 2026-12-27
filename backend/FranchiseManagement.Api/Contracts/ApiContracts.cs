// Here we store the exact formats of the data entering and leaving the endpoints.
using System.ComponentModel.DataAnnotations; // Bring validation labels.

namespace FranchiseManagement.Api.Contracts; // Group contracts under the Contracts folder.

// Requests are what the client sends on POST/PUT/PATCH; record gives a lightweight, immutable shape.
public record CreateFranchiseRequest(
    [Required, StringLength(150, MinimumLength = 2)] string Name); // Franchise name must be 2 to 150 chars.

public record CreateBranchRequest(
    [Required, StringLength(150, MinimumLength = 2)] string Name); // Branch name must be 2 to 150 chars.

public record CreateProductRequest(
    [Required, StringLength(150, MinimumLength = 2)] string Name, // Product name must be 2 to 150 chars.
    [Range(0, int.MaxValue, ErrorMessage = "Stock must be 0 or greater.")] int Stock, // Initial stock >= 0.
    [Range(0, double.MaxValue, ErrorMessage = "Price must be 0 or greater.")] decimal Price = 0m); // Defaults to 0 so existing calls still work.

public record UpdateStockRequest(
    [Range(0, int.MaxValue)] int Stock); // Update only the stock level to 0 or higher.

// Responses are what the backend returns to the client.
public record FranchiseResponse(int Id, string Name); // Returns franchise id and name.
public record BranchResponse(int Id, int FranchiseId, string Name); // Returns branch id, parent franchise id, and name.
public record ProductResponse(int Id, int BranchId, string Name, int Stock); // Returns product id, branch id, name, and stock.
