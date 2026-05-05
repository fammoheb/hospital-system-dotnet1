using HospitalManagementSystem.Data;
using HospitalManagementSystem.DTOs;
using HospitalManagementSystem.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Cryptography;
using System.Text;

namespace HospitalManagementSystem.Services;

public interface IAuthService
{
    Task<AuthResponseDto> RegisterAsync(RegisterRequest request);
    Task<AuthResponseDto> LoginAsync(LoginRequest request);
    Task<IEnumerable<UserResponseDto>> GetAllUsersAsync();
    Task<(bool Success, string Message)> ChangePasswordAsync(int userId, ChangePasswordDto dto);
}

public class AuthService : IAuthService
{
    private readonly AppDbContext _context;
    private readonly IConfiguration _configuration;

    public AuthService(AppDbContext context, IConfiguration configuration)
    {
        _context = context;
        _configuration = configuration;
    }

    public async Task<AuthResponseDto> RegisterAsync(RegisterRequest request)
    {
        var normalizedRole = request.Role.Trim();
        if (!normalizedRole.Equals("Doctor", StringComparison.OrdinalIgnoreCase) &&
            !normalizedRole.Equals("Patient", StringComparison.OrdinalIgnoreCase))
        {
            return new AuthResponseDto
            {
                Success = false,
                Message = "Only Doctor or Patient registration is allowed"
            };
        }

        // Check if user already exists
        var existingUser = await _context.Users
            .AsNoTracking()
            .FirstOrDefaultAsync(u => u.Email == request.Email);
        if (existingUser != null)
        {
            return new AuthResponseDto
            {
                Success = false,
                Message = "Email already registered"
            };
        }

        // Create new user
        var user = new User
        {
            FullName = request.FullName,
            Email = request.Email,
            PasswordHash = HashPassword(request.Password),
            Role = normalizedRole
        };

        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        if (normalizedRole.Equals("Doctor", StringComparison.OrdinalIgnoreCase))
        {
            var department = await _context.Departments
                .AsNoTracking()
                .FirstOrDefaultAsync();
            if (department == null)
            {
                department = new Department
                {
                    Name = "General Medicine",
                    Description = "General medical services"
                };
                _context.Departments.Add(department);
                await _context.SaveChangesAsync();
            }

            _context.DoctorProfiles.Add(new DoctorProfile
            {
                UserId = user.Id,
                Specialization = "General Medicine",
                Bio = "Newly registered doctor",
                YearsOfExperience = 0
            });

            _context.Doctors.Add(new Doctor
            {
                UserId = user.Id,
                DepartmentId = department.Id,
                LicenseNumber = $"LIC{user.Id:D4}"
            });
        }
        else if (normalizedRole.Equals("Patient", StringComparison.OrdinalIgnoreCase))
        {
            _context.Patients.Add(new Patient
            {
                UserId = user.Id,
                DateOfBirth = new DateTime(2000, 1, 1),
                BloodType = "Unknown",
                Address = "Not provided"
            });
        }

        await _context.SaveChangesAsync();

        // Generate JWT token
        var token = GenerateJwtToken(user);

        return new AuthResponseDto
        {
            Success = true,
            Message = "Registration successful",
            Token = token,
            User = new UserResponseDto
            {
                Id = user.Id,
                FullName = user.FullName,
                Email = user.Email,
                Role = user.Role
            }
        };
    }

    public async Task<AuthResponseDto> LoginAsync(LoginRequest request)
    {
        // Find user by email
        var user = await _context.Users
            .AsNoTracking()
            .FirstOrDefaultAsync(u => u.Email == request.Email);
        if (user == null || !VerifyPassword(request.Password, user.PasswordHash))
        {
            return new AuthResponseDto
            {
                Success = false,
                Message = "Invalid email or password"
            };
        }

        // Generate JWT token
        var token = GenerateJwtToken(user);

        return new AuthResponseDto
        {
            Success = true,
            Message = "Login successful",
            Token = token,
            User = new UserResponseDto
            {
                Id = user.Id,
                FullName = user.FullName,
                Email = user.Email,
                Role = user.Role
            }
        };
    }

    public async Task<(bool Success, string Message)> ChangePasswordAsync(int userId, ChangePasswordDto dto)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId);
        if (user == null)
            return (false, "User not found");

        if (!VerifyPassword(dto.CurrentPassword, user.PasswordHash))
            return (false, "Current password is incorrect");

        user.PasswordHash = HashPassword(dto.NewPassword);
        await _context.SaveChangesAsync();
        return (true, "Password changed successfully");
    }

    public async Task<IEnumerable<UserResponseDto>> GetAllUsersAsync()
    {
        return await _context.Users
            .AsNoTracking()
            .OrderBy(u => u.FullName)
            .Select(u => new UserResponseDto
            {
                Id = u.Id,
                FullName = u.FullName,
                Email = u.Email,
                Role = u.Role
            })
            .ToListAsync();
    }

    private string GenerateJwtToken(User user)
    {
        var jwtSettings = _configuration.GetSection("JwtSettings");
        var secretKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSettings["Secret"] ?? "DefaultSecretKey12345"));
        var signingCredentials = new SigningCredentials(secretKey, SecurityAlgorithms.HmacSha256);

        var claims = new List<System.Security.Claims.Claim>
        {
            new System.Security.Claims.Claim("id", user.Id.ToString()),
            new System.Security.Claims.Claim("email", user.Email),
            new System.Security.Claims.Claim("role", user.Role)
        };

        var token = new JwtSecurityToken(
            issuer: jwtSettings["Issuer"],
            audience: jwtSettings["Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(int.Parse(jwtSettings["ExpiryMinutes"] ?? "60")),
            signingCredentials: signingCredentials
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    private string HashPassword(string password)
    {
        using (var sha256 = SHA256.Create())
        {
            var hashedBytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password));
            return Convert.ToBase64String(hashedBytes);
        }
    }

    private bool VerifyPassword(string password, string hash)
    {
        using (var sha256 = SHA256.Create())
        {
            var hashOfInput = sha256.ComputeHash(Encoding.UTF8.GetBytes(password));
            var hashBytes = Convert.FromBase64String(hash);
            return hashOfInput.SequenceEqual(hashBytes);
        }
    }
    
}
