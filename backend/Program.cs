using HospitalManagementSystem.Data;
using HospitalManagementSystem.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using System;
using System.IO;
using System.Text;

var options = new WebApplicationOptions
{
    WebRootPath = Path.Combine(Directory.GetCurrentDirectory(), "../frontend")
};

var builder = WebApplication.CreateBuilder(options);

// Add services to the container
builder.Services.AddControllers();

// Add Entity Framework Core with SQLite
var dbPath = Path.Combine(builder.Environment.ContentRootPath, "hospital.db");
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite($"Data Source={dbPath}"));

// Add JWT Authentication
var jwtSettings = builder.Configuration.GetSection("JwtSettings");
var secretKey = Encoding.UTF8.GetBytes(jwtSettings["Secret"] ?? "DefaultSecretKey12345");

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(secretKey),
        ValidateIssuer = true,
        ValidIssuer = jwtSettings["Issuer"] ?? "HospitalManagementAPI",
        ValidateAudience = true,
        ValidAudience = jwtSettings["Audience"] ?? "HospitalManagementApp",
        ValidateLifetime = true,
        ClockSkew = TimeSpan.FromMinutes(5)
    };
    
    options.Events = new JwtBearerEvents
    {
        // Read JWT from the HttpOnly cookie when no Authorization header is present
        OnMessageReceived = context =>
        {
            if (!context.Request.Headers.ContainsKey("Authorization"))
            {
                var token = context.Request.Cookies["jwt"];
                if (!string.IsNullOrEmpty(token))
                    context.Token = token;
            }
            return Task.CompletedTask;
        },
        OnAuthenticationFailed = context =>
        {
            Console.WriteLine($"Token validation failed: {context.Exception.Message}");
            return Task.CompletedTask;
        },
        OnTokenValidated = context =>
        {
            Console.WriteLine("Token validated successfully");
            return Task.CompletedTask;
        }
    };
});

// Add Authorization
builder.Services.AddAuthorization();

// Register services for dependency injection
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IDoctorService, DoctorService>();
builder.Services.AddScoped<IPatientService, PatientService>();
builder.Services.AddScoped<IAppointmentService, AppointmentService>();
builder.Services.AddScoped<IDepartmentService, DepartmentService>();

// Add Swagger
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "Hospital Management System API",
        Version = "v1",
        Description = "API for managing doctors, patients, appointments, and departments"
    });

    // Add JWT Bearer authentication to Swagger
    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer",
        BearerFormat = "JWT",
        Description = "Type: Bearer YOUR_TOKEN  (example: Bearer eyJhbGci...)"
    });

    options.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            new string[] { }
        }
    });
});

// Add CORS for frontend
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins("http://localhost:5173", "http://localhost:3000", "http://localhost:3001", "http://localhost:3002", "http://localhost:3003", "http://localhost:3004", "http://localhost:3005", "http://127.0.0.1:5173", "http://127.0.0.1:3000", "http://127.0.0.1:3001")
              .AllowAnyMethod()
              .AllowAnyHeader()
              .AllowCredentials();
    });
});

var app = builder.Build();

// Apply migrations and seed database
using (var scope = app.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    dbContext.Database.Migrate();
    SeedDatabase(dbContext);
}

// Configure the HTTP request pipeline

// 1. CORS must be absolute first
app.UseCors("AllowFrontend");

// 2. Swagger
app.UseSwagger();
app.UseSwaggerUI(options =>
{
    options.SwaggerEndpoint("/swagger/v1/swagger.json", "Hospital Management System API");
});

// 3. Static files
if (!app.Environment.IsDevelopment())
{
    app.UseHttpsRedirection();
}
app.UseDefaultFiles();
app.UseStaticFiles();

// 4. Auth
app.UseAuthentication();
app.UseAuthorization();

// 5. Controllers
app.MapControllers();

// Force port 5000
app.Urls.Add("http://localhost:5000");

app.Run();

// Seed database with initial data
static void SeedDatabase(AppDbContext context)
{
    string HashPassword(string password)
    {
        using var sha256 = System.Security.Cryptography.SHA256.Create();
        var hashedBytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password));
        return Convert.ToBase64String(hashedBytes);
    }

    // Ensure a default admin account exists
    if (!context.Users.Any(u => u.Role == "Admin"))
    {
        context.Users.Add(new HospitalManagementSystem.Models.User
        {
            FullName = "Administrator",
            Email = "admin@clinic.com",
            PasswordHash = HashPassword("Admin123!"),
            Role = "Admin"
        });
    }

    // Seed departments only once
    if (!context.Departments.Any())
    {
        var cardiology = new HospitalManagementSystem.Models.Department
        {
            Name = "Cardiology",
            Description = "Heart and cardiovascular diseases"
        };
        var neurology = new HospitalManagementSystem.Models.Department
        {
            Name = "Neurology",
            Description = "Brain and nervous system disorders"
        };
        var orthopedics = new HospitalManagementSystem.Models.Department
        {
            Name = "Orthopedics",
            Description = "Bones, joints, and related structures"
        };
        var pediatrics = new HospitalManagementSystem.Models.Department
        {
            Name = "Pediatrics",
            Description = "Medical care for infants, children, and adolescents"
        };

        context.Departments.AddRange(cardiology, neurology, orthopedics, pediatrics);
    }

    context.SaveChanges();
}
