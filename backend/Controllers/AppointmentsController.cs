using HospitalManagementSystem.DTOs;
using HospitalManagementSystem.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HospitalManagementSystem.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize]
public class AppointmentsController : ControllerBase
{
    private readonly IAppointmentService _appointmentService;

    public AppointmentsController(IAppointmentService appointmentService)
    {
        _appointmentService = appointmentService;
    }

    /// <summary>
    /// Get all appointments (Admin, Doctor, Patient)
    /// </summary>
    [HttpGet]
    [Authorize(Roles = "Admin,Doctor,Patient")]
    public async Task<IActionResult> GetAllAppointments()
    {
        var appointments = await _appointmentService.GetAllAppointmentsAsync();
        return Ok(appointments);
    }

    /// <summary>
    /// Get appointments by doctor ID (Admin, Doctor, Patient)
    /// </summary>
    [HttpGet("doctor/{doctorId}")]
    [Authorize(Roles = "Admin,Doctor,Patient")]
    public async Task<IActionResult> GetAppointmentsByDoctor(int doctorId)
    {
        var appointments = await _appointmentService.GetAppointmentsByDoctorAsync(doctorId);
        return Ok(appointments);
    }

    /// <summary>
    /// Get appointments by patient ID (Admin, Doctor, Patient)
    /// </summary>
    [HttpGet("patient/{patientId}")]
    [Authorize(Roles = "Admin,Doctor,Patient")]
    public async Task<IActionResult> GetAppointmentsByPatient(int patientId)
    {
        var appointments = await _appointmentService.GetAppointmentsByPatientAsync(patientId);
        return Ok(appointments);
    }

    /// <summary>
    /// Get appointment by ID (Admin, Doctor, Patient)
    /// </summary>
    [HttpGet("{id}")]
    [Authorize(Roles = "Admin,Doctor,Patient")]
    public async Task<IActionResult> GetAppointmentById(int id)
    {
        var appointment = await _appointmentService.GetAppointmentByIdAsync(id);
        if (appointment == null)
            return NotFound();

        return Ok(appointment);
    }

    /// <summary>
    /// Create a new appointment (Admin, Patient)
    /// </summary>
    [HttpPost]
    [Authorize(Roles = "Admin,Patient")]
    public async Task<IActionResult> CreateAppointment([FromBody] CreateAppointmentDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        var appointment = await _appointmentService.CreateAppointmentAsync(dto);
        return CreatedAtAction(nameof(GetAppointmentById), new { id = appointment.Id }, appointment);
    }

    /// <summary>
    /// Update appointment (Admin, Doctor, Patient).
    /// When a Patient updates, status is controlled server-side:
    /// if the appointment was Confirmed it resets to Pending, otherwise it stays unchanged.
    /// </summary>
    [HttpPut("{id}")]
    [Authorize(Roles = "Admin,Doctor,Patient")]
    public async Task<IActionResult> UpdateAppointment(int id, [FromBody] UpdateAppointmentDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        // Debug: print all claims to console so we can see exact claim types
        Console.WriteLine("=== UPDATE APPOINTMENT CLAIMS ===");
        foreach (var claim in User.Claims)
            Console.WriteLine($"  Type={claim.Type} Value={claim.Value}");

        var callerRole = User.Claims.FirstOrDefault(c => c.Type == "role")?.Value
                      ?? User.Claims.FirstOrDefault(c => c.Type == System.Security.Claims.ClaimTypes.Role)?.Value;
        Console.WriteLine($"  callerRole resolved to: {callerRole}");

        if (callerRole == "Patient")
        {
            // Patients cannot choose the status themselves.
            // If the appointment was Confirmed, rescheduling it resets to Pending.
            var current = await _appointmentService.GetAppointmentByIdAsync(id);
            if (current == null)
                return NotFound();
            dto.Status = current.Status == "Confirmed" ? "Pending" : current.Status;
        }

        var appointment = await _appointmentService.UpdateAppointmentAsync(id, dto);
        if (appointment == null)
            return NotFound();

        return Ok(appointment);
    }

    /// <summary>
    /// Delete appointment (Admin only)
    /// </summary>
    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> DeleteAppointment(int id)
    {
        var success = await _appointmentService.DeleteAppointmentAsync(id);
        if (!success)
            return NotFound();

        return NoContent();
    }
}
