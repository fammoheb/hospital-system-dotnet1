using HospitalManagementSystem.DTOs;
using HospitalManagementSystem.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HospitalManagementSystem.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize]
public class DoctorsController : ControllerBase
{
    private readonly IDoctorService _doctorService;

    public DoctorsController(IDoctorService doctorService)
    {
        _doctorService = doctorService;
    }

    [HttpGet]
    [Authorize(Roles = "Admin,Patient,Doctor")]
    public async Task<IActionResult> GetAllDoctors()
    {
        var doctors = await _doctorService.GetAllDoctorsAsync();
        return Ok(doctors);
    }

    // Added Doctor role — doctors need to view their own and others' profiles
    [HttpGet("{id}")]
    [Authorize(Roles = "Admin,Patient,Doctor")]
    public async Task<IActionResult> GetDoctorById(int id)
    {
        var doctor = await _doctorService.GetDoctorByIdAsync(id);
        if (doctor == null)
            return NotFound();

        return Ok(doctor);
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> CreateDoctor([FromBody] CreateDoctorDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        var doctor = await _doctorService.CreateDoctorAsync(dto);
        return CreatedAtAction(nameof(GetDoctorById), new { id = doctor.Id }, doctor);
    }

    [HttpPost("full")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> CreateFullDoctor([FromBody] CreateFullDoctorDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        var (success, message, doctor) = await _doctorService.CreateFullDoctorAsync(dto);
        if (!success)
            return BadRequest(new { message });

        return CreatedAtAction(nameof(GetDoctorById), new { id = doctor!.Id }, doctor);
    }

    // Doctors may only update their own record; admins can update any
    [HttpPut("{id}")]
    [Authorize(Roles = "Admin,Doctor")]
    public async Task<IActionResult> UpdateDoctor(int id, [FromBody] UpdateDoctorDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        var userRole = User.Claims.FirstOrDefault(c => c.Type == "role")?.Value
                    ?? User.Claims.FirstOrDefault(c => c.Type == System.Security.Claims.ClaimTypes.Role)?.Value;
        if (userRole == "Doctor")
        {
            if (!int.TryParse(User.Claims.FirstOrDefault(c => c.Type == "id")?.Value, out int userId))
                return Unauthorized();

            var existing = await _doctorService.GetDoctorByIdAsync(id);
            if (existing == null) return NotFound();
            if (existing.UserId != userId) return Forbid();
        }

        var doctor = await _doctorService.UpdateDoctorAsync(id, dto);
        if (doctor == null)
            return NotFound();

        return Ok(doctor);
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> DeleteDoctor(int id)
    {
        var success = await _doctorService.DeleteDoctorAsync(id);
        if (!success)
            return NotFound();

        return NoContent();
    }
}
