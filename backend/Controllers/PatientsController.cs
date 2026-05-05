using HospitalManagementSystem.DTOs;
using HospitalManagementSystem.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HospitalManagementSystem.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize]
public class PatientsController : ControllerBase
{
    private readonly IPatientService _patientService;

    public PatientsController(IPatientService patientService)
    {
        _patientService = patientService;
    }

    // Patients may see the list; frontend filters it down to their own record
    [HttpGet]
    [Authorize(Roles = "Admin,Doctor,Patient")]
    public async Task<IActionResult> GetAllPatients()
    {
        var patients = await _patientService.GetAllPatientsAsync();
        return Ok(patients);
    }

    // Added Patient role with ownership enforcement
    [HttpGet("{id}")]
    [Authorize(Roles = "Admin,Doctor,Patient")]
    public async Task<IActionResult> GetPatientById(int id)
    {
        var patient = await _patientService.GetPatientByIdAsync(id);
        if (patient == null)
            return NotFound();

        // A patient may only fetch their own record
        var userRole = User.Claims.FirstOrDefault(c => c.Type == "role")?.Value ?? User.Claims.FirstOrDefault(c => c.Type == System.Security.Claims.ClaimTypes.Role)?.Value;
        if (userRole == "Patient")
        {
            if (!int.TryParse(User.Claims.FirstOrDefault(c => c.Type == "id")?.Value, out int userId))
                return Unauthorized();
            if (patient.UserId != userId)
                return Forbid();
        }

        return Ok(patient);
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> CreatePatient([FromBody] CreatePatientDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        var patient = await _patientService.CreatePatientAsync(dto);
        return CreatedAtAction(nameof(GetPatientById), new { id = patient.Id }, patient);
    }

    [HttpPost("full")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> CreateFullPatient([FromBody] CreateFullPatientDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        var (success, message, patient) = await _patientService.CreateFullPatientAsync(dto);
        if (!success)
            return BadRequest(new { message });

        return CreatedAtAction(nameof(GetPatientById), new { id = patient!.Id }, patient);
    }

    // Patients may only update their own record; admins can update any
    [HttpPut("{id}")]
    [Authorize(Roles = "Admin,Patient")]
    public async Task<IActionResult> UpdatePatient(int id, [FromBody] UpdatePatientDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        var userRole = User.Claims.FirstOrDefault(c => c.Type == "role")?.Value ?? User.Claims.FirstOrDefault(c => c.Type == System.Security.Claims.ClaimTypes.Role)?.Value;
        if (userRole == "Patient")
        {
            if (!int.TryParse(User.Claims.FirstOrDefault(c => c.Type == "id")?.Value, out int userId))
                return Unauthorized();

            var existing = await _patientService.GetPatientByIdAsync(id);
            if (existing == null) return NotFound();
            if (existing.UserId != userId) return Forbid();
        }

        var patient = await _patientService.UpdatePatientAsync(id, dto);
        if (patient == null)
            return NotFound();

        return Ok(patient);
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin,Patient")]
    public async Task<IActionResult> DeletePatient(int id)
    {
        var userRole = User.Claims.FirstOrDefault(c => c.Type == "role")?.Value ?? User.Claims.FirstOrDefault(c => c.Type == System.Security.Claims.ClaimTypes.Role)?.Value;
        if (userRole == "Patient")
        {
            if (!int.TryParse(User.Claims.FirstOrDefault(c => c.Type == "id")?.Value, out int userId))
                return Unauthorized();

            var existing = await _patientService.GetPatientByIdAsync(id);
            if (existing == null) return NotFound();
            if (existing.UserId != userId) return Forbid();
        }

        var success = await _patientService.DeletePatientAsync(id);
        if (!success)
            return NotFound();

        return NoContent();
    }
}
