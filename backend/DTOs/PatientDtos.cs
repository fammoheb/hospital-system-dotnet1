using System.ComponentModel.DataAnnotations;

namespace HospitalManagementSystem.DTOs;

public class CreateFullPatientDto
{
    [Required(ErrorMessage = "Full name is required")]
    [MaxLength(100)]
    public required string FullName { get; set; }

    [Required(ErrorMessage = "Email is required")]
    [EmailAddress(ErrorMessage = "Invalid email format")]
    public required string Email { get; set; }

    [Required(ErrorMessage = "Password is required")]
    [MinLength(8, ErrorMessage = "Password must be at least 8 characters")]
    public required string Password { get; set; }

    [Required(ErrorMessage = "Date of birth is required")]
    public DateTime DateOfBirth { get; set; }

    [Required(ErrorMessage = "Blood type is required")]
    [MaxLength(5)]
    public required string BloodType { get; set; }

    [Required(ErrorMessage = "Address is required")]
    [MaxLength(200)]
    public required string Address { get; set; }
}

public class CreatePatientDto
{
    [Required(ErrorMessage = "User ID is required")]
    public int UserId { get; set; }

    [Required(ErrorMessage = "Date of birth is required")]
    public DateTime DateOfBirth { get; set; }

    [Required(ErrorMessage = "Blood type is required")]
    [MaxLength(5)]
    public required string BloodType { get; set; }

    [Required(ErrorMessage = "Address is required")]
    [MaxLength(200)]
    public required string Address { get; set; }
}

public class UpdatePatientDto
{
    public DateTime? DateOfBirth { get; set; }

    [MaxLength(5)]
    public string? BloodType { get; set; }

    [MaxLength(200)]
    public string? Address { get; set; }
}

public class PatientResponseDto
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public string PatientName { get; set; } = "";
    public string Email { get; set; } = "";
    public DateTime DateOfBirth { get; set; }
    public string BloodType { get; set; } = "";
    public string Address { get; set; } = "";
}
