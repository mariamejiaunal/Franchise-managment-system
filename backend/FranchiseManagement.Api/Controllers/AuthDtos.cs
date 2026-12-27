namespace FranchiseManagement.Api.Controllers;

// request body for user registration
public record RegisterRequest(
    string FullName,
    string Email,
    string Password,
    string? Role
);

// request body for user login
public record LoginRequest(
    string Email,
    string Password
);

// response returned after register or login
public record AuthResponse(
    string Token,
    int UserId,
    string FullName,
    string Email,
    string Role
);