namespace FranchiseManagement.Api.Models;

// represents a registered user in the system
public class User
{
    // unique user id
    public int Id { get; set; }

    // user full name shown in the dashboard
    public string FullName { get; set; } = string.Empty;

    // unique email used to log in
    public string Email { get; set; } = string.Empty;

    // hashed password (never save plain text)
    public string PasswordHash { get; set; } = string.Empty;

    // user role: Admin, Write or Reader
    public string Role { get; set; } = "Reader";

    // date when the account was created
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}