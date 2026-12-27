// Bridge between C# classes and SQL Server, including change tracking and query configuration.
using FranchiseManagement.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace FranchiseManagement.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { } // Pass connection options to EF Core.

    public DbSet<Franchise> Franchises => Set<Franchise>(); // Franchises table set.
    public DbSet<Branch> Branches => Set<Branch>(); // Branches table set.
    public DbSet<Product> Products => Set<Product>(); // Products table set.
    public DbSet<User> Users => Set<User>(); // Users table set.

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Franchise>(entity =>
        {
            entity.ToTable("Franchises"); // Explicit SQL table name.
            entity.Property(f => f.Name).HasColumnName("FranchiseName").IsRequired().HasMaxLength(160);
            entity.HasMany(f => f.Branches)
                  .WithOne(b => b.Franchise)
                  .HasForeignKey(b => b.FranchiseId)
                  .OnDelete(DeleteBehavior.Restrict); // Matches SQL FK_Branches_Franchises ON DELETE NO ACTION.
        });

        modelBuilder.Entity<Branch>(entity =>
        {
            entity.ToTable("Branches"); // Explicit SQL table name.
            entity.Property(b => b.Name).HasColumnName("BranchName").IsRequired().HasMaxLength(160);
            entity.HasMany(b => b.Products)
                  .WithOne(p => p.Branch)
                  .HasForeignKey(p => p.BranchId)
                  .OnDelete(DeleteBehavior.Restrict); // Matches SQL FK_Products_Branches ON DELETE NO ACTION.
        });

        modelBuilder.Entity<Product>(entity =>
        {
            entity.ToTable("Products"); // Explicit SQL table name.
            entity.Property(p => p.Name).HasColumnName("ProductName").IsRequired().HasMaxLength(160);
            entity.Property(p => p.Price).HasColumnName("Price").HasColumnType("decimal(18, 2)");
            entity.Property(p => p.Stock).HasColumnName("StockQuantity").HasDefaultValue(0);
            entity.Property(p => p.UpdatedAt).HasColumnName("UpdatedAt");
        });
    }
}