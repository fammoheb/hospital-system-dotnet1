using HospitalManagementSystem.Data;
using HospitalManagementSystem.DTOs;
using HospitalManagementSystem.Models;
using Microsoft.EntityFrameworkCore;
using System.Security.Cryptography;
using System.Text;

namespace HospitalManagementSystem.Services;

public interface IPatientService
{
    Task<List<PatientResponseDto>> GetAllPatientsAsync();
    Task<PatientResponseDto?> GetPatientByIdAsync(int id);
    Task<PatientResponseDto> CreatePatientAsync(CreatePatientDto dto);
    Task<(bool Success, string Message, PatientResponseDto? Patient)> CreateFullPatientAsync(CreateFullPatientDto dto);
    Task<PatientResponseDto?> UpdatePatientAsync(int id, UpdatePatientDto dto);
    Task<bool> DeletePatientAsync(int id);
}

public class PatientService : IPatientService
{
    private readonly AppDbContext _context;

    public PatientService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<PatientResponseDto>> GetAllPatientsAsync()
    {
        return await _context.Patients
            .AsNoTracking()
            .Include(p => p.User)
            .Where(p => p.User != null)
            .Select(p => new PatientResponseDto
            {
                Id = p.Id,
                UserId = p.UserId,
                PatientName = p.User!.FullName,
                Email = p.User.Email,
                DateOfBirth = p.DateOfBirth,
                BloodType = p.BloodType,
                Address = p.Address
            })
            .ToListAsync();
    }

    public async Task<PatientResponseDto?> GetPatientByIdAsync(int id)
    {
        return await _context.Patients
            .AsNoTracking()
            .Include(p => p.User)
            .Where(p => p.Id == id && p.User != null)
            .Select(p => new PatientResponseDto
            {
                Id = p.Id,
                UserId = p.UserId,
                PatientName = p.User!.FullName,
                Email = p.User.Email,
                DateOfBirth = p.DateOfBirth,
                BloodType = p.BloodType,
                Address = p.Address
            })
            .FirstOrDefaultAsync();
    }

    public async Task<(bool Success, string Message, PatientResponseDto? Patient)> CreateFullPatientAsync(CreateFullPatientDto dto)
    {
        if (await _context.Users.AnyAsync(u => u.Email == dto.Email))
            return (false, "Email is already registered", null);

        var user = new User
        {
            FullName = dto.FullName,
            Email = dto.Email,
            PasswordHash = HashPassword(dto.Password),
            Role = "Patient"
        };
        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        var patient = new Patient
        {
            UserId = user.Id,
            DateOfBirth = dto.DateOfBirth,
            BloodType = dto.BloodType,
            Address = dto.Address
        };
        _context.Patients.Add(patient);
        await _context.SaveChangesAsync();

        var result = await GetPatientByIdAsync(patient.Id);
        return (true, "Patient created successfully", result);
    }

    public async Task<PatientResponseDto> CreatePatientAsync(CreatePatientDto dto)
    {
        var patient = new Patient
        {
            UserId = dto.UserId,
            DateOfBirth = dto.DateOfBirth,
            BloodType = dto.BloodType,
            Address = dto.Address
        };

        _context.Patients.Add(patient);
        await _context.SaveChangesAsync();

        return new PatientResponseDto
        {
            Id = patient.Id,
            UserId = patient.UserId,
            PatientName = "",
            Email = "",
            DateOfBirth = patient.DateOfBirth,
            BloodType = patient.BloodType,
            Address = patient.Address
        };
    }

    public async Task<PatientResponseDto?> UpdatePatientAsync(int id, UpdatePatientDto dto)
    {
        var patient = await _context.Patients.FirstOrDefaultAsync(p => p.Id == id);
        if (patient == null)
            return null;

        if (dto.DateOfBirth.HasValue)
            patient.DateOfBirth = dto.DateOfBirth.Value;
        if (!string.IsNullOrEmpty(dto.BloodType))
            patient.BloodType = dto.BloodType;
        if (!string.IsNullOrEmpty(dto.Address))
            patient.Address = dto.Address;

        await _context.SaveChangesAsync();

        return await GetPatientByIdAsync(id);
    }

    public async Task<bool> DeletePatientAsync(int id)
    {
        var patient = await _context.Patients.FirstOrDefaultAsync(p => p.Id == id);
        if (patient == null)
            return false;

        _context.Patients.Remove(patient);
        await _context.SaveChangesAsync();

        return true;
    }

    private static string HashPassword(string password)
    {
        using var sha256 = SHA256.Create();
        var hashedBytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password));
        return Convert.ToBase64String(hashedBytes);
    }
}
