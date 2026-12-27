// Main entry point of our API. Here we set up the database, CORS, Swagger, error handling, and all the endpoints.
using System.ComponentModel.DataAnnotations; // Bring the validation labels.
using FranchiseManagement.Api.Contracts; // Bring our request and response formats.
using FranchiseManagement.Api.Data; // Bring AppDbContext (the bridge to the database).
using FranchiseManagement.Api.Models; // Bring Franchise, Branch, and Product classes.
using Microsoft.EntityFrameworkCore; // Bring EF Core tools like ToListAsync and AnyAsync.

var builder = WebApplication.CreateBuilder(args); // Create the builder to configure services before running the app.

// Grab the connection string from appsettings.json. If it is missing, stop the app with a clear message.
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException("Connection string 'DefaultConnection' was not found.");

// Connect AppDbContext to SQL Server using that connection string.
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(connectionString));

// Set up CORS so our React frontend (Vite on localhost:5173) is allowed to call this API.
builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendDev", policy =>
        policy.WithOrigins("http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod());
});

// Turn on Swagger so we can see and test all endpoints in the browser.
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build(); // Build the app with everything we just configured.

// If something crashes unexpectedly, return a clean JSON error instead of showing stack traces.
app.UseExceptionHandler(errorApp =>
{
    errorApp.Run(async context =>
    {
        context.Response.StatusCode = StatusCodes.Status500InternalServerError;
        await context.Response.WriteAsJsonAsync(new { error = "An unexpected error occurred." });
    });
});

// Show Swagger only when we are running in Development mode.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("FrontendDev"); // Apply the CORS policy we created above.

// Small helper to check our validation rules (like Required, StringLength, and Range) in Minimal APIs.
static bool TryValidate<T>(T model, out Dictionary<string, string[]> errors)
{
    var context = new ValidationContext(model!);
    var results = new List<ValidationResult>();
    var isValid = Validator.TryValidateObject(model!, context, results, validateAllProperties: true);

    // Group the error messages by property name so the response is easy to read.
    errors = results
        .GroupBy(r => r.MemberNames.FirstOrDefault() ?? string.Empty)
        .ToDictionary(g => g.Key, g => g.Select(r => r.ErrorMessage ?? "Invalid value").ToArray());

    return isValid;
}

// Franchises

// GET: return the list of all franchises, ordered by Id.
app.MapGet("/api/franchises", async (AppDbContext db) =>
{
    var items = await db.Franchises
        .AsNoTracking() // Read-only query, faster because EF does not track changes here.
        .OrderBy(f => f.Id)
        .Select(f => new FranchiseResponse(f.Id, f.Name)) // Return only what the client needs.
        .ToListAsync();

    return Results.Ok(items);
});

// POST: create a new franchise and save it to the database.
app.MapPost("/api/franchises", async (CreateFranchiseRequest request, AppDbContext db) =>
{
    if (!TryValidate(request, out var errors))
        return Results.ValidationProblem(errors); // Return 400 if the name is invalid.

    var franchise = new Franchise { Name = request.Name.Trim() }; // Trim removes extra spaces.
    db.Franchises.Add(franchise);
    await db.SaveChangesAsync(); // Actually insert the new row into SQL Server.

    // Return 201 Created with the new franchise data.
    return Results.Created($"/api/franchises/{franchise.Id}", new FranchiseResponse(franchise.Id, franchise.Name));
});

// Branches

// GET: return all branches that belong to a specific franchise.
app.MapGet("/api/franchises/{franchiseId:int}/branches", async (int franchiseId, AppDbContext db) =>
{
    // First check if the franchise exists. If not, return 404.
    if (!await db.Franchises.AnyAsync(f => f.Id == franchiseId))
        return Results.NotFound(new { error = $"Franchise {franchiseId} was not found." });

    var branches = await db.Branches
        .AsNoTracking()
        .Where(b => b.FranchiseId == franchiseId)
        .OrderBy(b => b.Id)
        .Select(b => new BranchResponse(b.Id, b.FranchiseId, b.Name))
        .ToListAsync();

    return Results.Ok(branches);
});

// POST: create a new branch inside an existing franchise.
app.MapPost("/api/franchises/{franchiseId:int}/branches", async (int franchiseId, CreateBranchRequest request, AppDbContext db) =>
{
    if (!TryValidate(request, out var errors))
        return Results.ValidationProblem(errors);

    // Make sure the parent franchise exists before adding a branch to it.
    if (!await db.Franchises.AnyAsync(f => f.Id == franchiseId))
        return Results.NotFound(new { error = $"Franchise {franchiseId} was not found." });

    var branch = new Branch { FranchiseId = franchiseId, Name = request.Name.Trim() };
    db.Branches.Add(branch);
    await db.SaveChangesAsync();

    return Results.Created($"/api/franchises/{franchiseId}/branches/{branch.Id}",
        new BranchResponse(branch.Id, branch.FranchiseId, branch.Name));
});

// Products 

// GET: return all products that belong to a specific branch.
app.MapGet("/api/branches/{branchId:int}/products", async (int branchId, AppDbContext db) =>
{
    // Check if the branch exists first.
    if (!await db.Branches.AnyAsync(b => b.Id == branchId))
        return Results.NotFound(new { error = $"Branch {branchId} was not found." });

    var products = await db.Products
        .AsNoTracking()
        .Where(p => p.BranchId == branchId)
        .OrderBy(p => p.Id)
        .Select(p => new ProductResponse(p.Id, p.BranchId, p.Name, p.Stock))
        .ToListAsync();

    return Results.Ok(products);
});

// POST: create a new product inside an existing branch.
app.MapPost("/api/branches/{branchId:int}/products", async (int branchId, CreateProductRequest request, AppDbContext db) =>
{
    if (!TryValidate(request, out var errors))
        return Results.ValidationProblem(errors);

    // Make sure the branch exists before adding a product to it.
    if (!await db.Branches.AnyAsync(b => b.Id == branchId))
        return Results.NotFound(new { error = $"Branch {branchId} was not found." });

    var product = new Product
    {
        BranchId = branchId,
        Name = request.Name.Trim(), // Remove leading/trailing spaces.
        Stock = request.Stock, // Initial inventory count.
        Price = request.Price, // Matches DECIMAL(18, 2) NOT NULL in SQL Server.
        UpdatedAt = DateTime.UtcNow // Matches DATETIME2 NOT NULL in SQL Server.
    };

    db.Products.Add(product);
    await db.SaveChangesAsync();

    return Results.Created($"/api/branches/{branchId}/products/{product.Id}",
        new ProductResponse(product.Id, product.BranchId, product.Name, product.Stock));
});

// PATCH: update only the stock of an existing product.
app.MapPatch("/api/products/{productId:int}/stock", async (int productId, UpdateStockRequest request, AppDbContext db) =>
{
    if (!TryValidate(request, out var errors))
        return Results.ValidationProblem(errors);

    // Look for the product by its Id. If it is not there, return 404.
    var product = await db.Products.FindAsync(productId);
    if (product is null)
        return Results.NotFound(new { error = $"Product {productId} was not found." });

    product.Stock = request.Stock; // Replace the old stock with the new value.
    product.UpdatedAt = DateTime.UtcNow; // Update the timestamp to now.
    await db.SaveChangesAsync(); // Save the change to the database.

    return Results.Ok(new ProductResponse(product.Id, product.BranchId, product.Name, product.Stock));
});

app.Run(); // Start the web server and listen for requests.
