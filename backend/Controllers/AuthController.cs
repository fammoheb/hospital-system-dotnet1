using HospitalManagementSystem.DTOs;
using HospitalManagementSystem.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HospitalManagementSystem.Controllers;

[Route("api/[controller]")]
[ApiController]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterRequest request)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        var result = await _authService.RegisterAsync(request);
        if (!result.Success)
            return BadRequest(result);

        SetTokenCookie(result.Token!);
        return Ok(new
        {
            success = result.Success,
            token = result.Token,
            message = result.Message,
            user = new
            {
                id = result.User?.Id,
                fullName = result.User?.FullName,
                email = result.User?.Email,
                role = result.User?.Role
            }
        });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        var result = await _authService.LoginAsync(request);
        if (!result.Success)
            return Unauthorized(result);

        SetTokenCookie(result.Token!);

        return Ok(new
        {
            success = result.Success,
            token = result.Token,
            message = result.Message,
            user = new
            {
                id = result.User?.Id,
                fullName = result.User?.FullName,
                email = result.User?.Email,
                role = result.User?.Role
            }
        });
    }

    [HttpPut("change-password")]
    [Authorize]
    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        if (!int.TryParse(User.Claims.FirstOrDefault(c => c.Type == "id")?.Value, out int userId))
            return Unauthorized();

        var (success, message) = await _authService.ChangePasswordAsync(userId, dto);
        if (!success)
            return BadRequest(new { message });

        return Ok(new { message });
    }

    [HttpGet("users")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetAllUsers()
    {
        var users = await _authService.GetAllUsersAsync();
        return Ok(users);
    }

    [HttpPost("logout")]
    [Authorize]
    public IActionResult Logout()
    {
        Response.Cookies.Delete("jwt");
        return Ok(new { message = "Logged out successfully" });
    }

    private void SetTokenCookie(string token)
    {
        Response.Cookies.Append("jwt", token, new CookieOptions
        {
            HttpOnly = true,
            Secure = false,         // false so the cookie works over HTTP on localhost
            SameSite = SameSiteMode.Lax,
            Expires = DateTimeOffset.UtcNow.AddHours(24)
        });
    }
}
