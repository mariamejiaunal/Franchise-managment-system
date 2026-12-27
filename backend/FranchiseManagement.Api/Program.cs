using System.ComponentModel.DataAnnotations;
using System.Text;
using FranchiseManagement.Api.Contracts;
using FranchiseManagement.Api.Data;
using FranchiseManagement.Api.Models;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException("Connection string 'DefaultConnection' was not found.");

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(connectionString));

builder.Services.AddControllers();

var jwtKey = builder.Configuration["Jwt:Key"];
if (!string.IsNullOrWhiteSpace(jwtKey))
{
    builder.Services
        .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
        .AddJwtBearer(options =>
        {
            options.TokenValidationParameters = new TokenValidationParameters
            {
                ValidateIssuer = true,
                ValidateAudience = true,
                ValidateLifetime = true,
                ValidateIssuerSigningKey = true,
                ValidIssuer = builder.Configuration["Jwt:Issuer"] ?? "FranchiseManagement.Api",
                ValidAudience = builder.Configuration["Jwt:Audience"] ?? "FranchiseManagement.Client",
                IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
            };
        });
}

builder.Services.AddAuthorization();

builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendDev", policy =>
        policy.WithOrigins("http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod());
});

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

app.UseExceptionHandler(errorApp =>
{
    errorApp.Run(async context =>
    {
        context.Response.StatusCode = StatusCodes.Status500InternalServerError;
        await context.Response.WriteAsJsonAsync(new { error = "An unexpected error occurred." });
    });
});

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("FrontendDev");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

static bool TryValidate<T>(T model, out Dictionary<string, string[]> errors)
{
    var context = new ValidationContext(model!);
    var results = new List<ValidationResult>();
    var isValid = Validator.TryValidateObject(model!, context, results, validateAllProperties: true);

    errors = results
        .GroupBy(r => r.MemberNames.FirstOrDefault() ?? string.Empty)
        .ToDictionary(g => g.Key, g => g.Select(r => r.ErrorMessage ?? "Invalid value").ToArray());

    return isValid;
}

app.MapGet("/api/franchises", async (AppDbContext db) =>
{
    var items = await db.Franchises
        .AsNoTracking()
        .OrderBy(f => f.Id)
        .Select(f => new FranchiseResponse(f.Id, f.Name))
        .ToListAsync();

    return Results.Ok(items);
});

app.MapPost("/api/franchises", async (CreateFranchiseRequest request, AppDbContext db) =>
{
    if (!TryValidate(request, out var errors))
        return Results.ValidationProblem(errors);

    var franchise = new Franchise { Name = request.Name.Trim() };
    db.Franchises.Add(franchise);
    await db.SaveChangesAsync();

    return Results.Created($"/api/franchises/{franchise.Id}", new FranchiseResponse(franchise.Id, franchise.Name));
});

app.MapGet("/api/franchises/{franchiseId:int}/branches", async (int franchiseId, AppDbContext db) =>
{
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

app.MapPost("/api/franchises/{franchiseId:int}/branches", async (int franchiseId, CreateBranchRequest request, AppDbContext db) =>
{
    if (!TryValidate(request, out var errors))
        return Results.ValidationProblem(errors);

    if (!await db.Franchises.AnyAsync(f => f.Id == franchiseId))
        return Results.NotFound(new { error = $"Franchise {franchiseId} was not found." });

    var branch = new Branch { FranchiseId = franchiseId, Name = request.Name.Trim() };
    db.Branches.Add(branch);
    await db.SaveChangesAsync();

    return Results.Created($"/api/franchises/{franchiseId}/branches/{branch.Id}",
        new BranchResponse(branch.Id, branch.FranchiseId, branch.Name));
});

app.MapGet("/api/branches/{branchId:int}/products", async (int branchId, AppDbContext db) =>
{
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

app.MapPost("/api/branches/{branchId:int}/products", async (int branchId, CreateProductRequest request, AppDbContext db) =>
{
    if (!TryValidate(request, out var errors))
        return Results.ValidationProblem(errors);

    if (!await db.Branches.AnyAsync(b => b.Id == branchId))
        return Results.NotFound(new { error = $"Branch {branchId} was not found." });

    var product = new Product
    {
        BranchId = branchId,
        Name = request.Name.Trim(),
        Stock = request.Stock,
        Price = request.Price,
        UpdatedAt = DateTime.UtcNow
    };

    db.Products.Add(product);
    await db.SaveChangesAsync();

    return Results.Created($"/api/branches/{branchId}/products/{product.Id}",
        new ProductResponse(product.Id, product.BranchId, product.Name, product.Stock));
});

app.MapPatch("/api/products/{productId:int}/stock", async (int productId, UpdateStockRequest request, AppDbContext db) =>
{
    if (!TryValidate(request, out var errors))
        return Results.ValidationProblem(errors);

    var product = await db.Products.FindAsync(productId);
    if (product is null)
        return Results.NotFound(new { error = $"Product {productId} was not found." });

    product.Stock = request.Stock;
    product.UpdatedAt = DateTime.UtcNow;
    await db.SaveChangesAsync();

    return Results.Ok(new ProductResponse(product.Id, product.BranchId, product.Name, product.Stock));
});

app.Run();