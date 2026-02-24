using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WritersApp.Models;
using   WritersApp.Services;

namespace WritersApp.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UserController : ControllerBase
    {
        private readonly UserService _userService;

        public UserController(UserService userService) => _userService = userService;

        [HttpGet]
        public async Task<List<User>> Get() => await _userService.GetAllAsync();

        [HttpGet("profile")]
        [Authorize] 
        public async Task<IActionResult> GetProfile()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null) return Unauthorized();

            var user = await _userService.GetByIdAsync(userId);
            if (user == null) return NotFound("Pisac nije pronađen.");

            user.PasswordHash = ""; 

            return Ok(user);
        }

        [HttpGet("{id}")]
        [Authorize] 
        public async Task<IActionResult> GetUserById(string id)
        {
            if (string.IsNullOrEmpty(id)) 
            {
                return BadRequest("Informacije o piscu su corruptovane.");
            }

            var user = await _userService.GetByIdAsync(id);
            if (user == null) return NotFound("Zapis o ovom piscu ne postoji u arhivi.");

            user.PasswordHash = ""; 

            return Ok(user);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(string id, User updatedUser)
        {
            var user = await _userService.GetByIdAsync(id);
            if (user is null) return NotFound();

            updatedUser.Id = user.Id;
            await _userService.UpdateAsync(id, updatedUser);
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var user = await _userService.GetByIdAsync(id);
            if (user is null) return NotFound();

            await _userService.RemoveAsync(id);
            return NoContent();
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register(RegisterRequest request)
        {
            var existingUser = await _userService.GetByEmailAsync(request.Email);
            if (existingUser != null) return BadRequest("Korisnik sa ovim emailom već postoji.");

            var newUser = new User
            {
                Username = request.Username,
                Email = request.Email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
                Bio = request.Bio,
                Role = "Author",
                CreatedAt = DateTime.UtcNow
            };

            await _userService.CreateAsync(newUser);
            return Ok(new { Message = "Uspesna registracija" });
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginRequest request)
        {
            var user = await _userService.GetByEmailAsync(request.Email);
            if (user == null) return Unauthorized("Pogrešan email ili lozinka.");

            bool isPasswordValid = BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash);
            if (!isPasswordValid) return Unauthorized("Pogrešan email ili lozinka.");

            var token = _userService.GenerateJwtToken(user);
            return Ok(new { Token = token, UserId = user.Id, Username = user.Username });
        }

        [HttpPut("profile/bio")]
        [Authorize] 
        public async Task<IActionResult> UpdateBio([FromBody] BioUpdateDto dto)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null) return Unauthorized();

            await _userService.UpdateBioAsync(userId, dto.Bio);
            return Ok();
        }

        [HttpPut("profile/settings")]
        [Authorize]
        public async Task<IActionResult> UpdateSettings([FromBody] ProfileSettingsDto dto)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null) return Unauthorized();

            var success = await _userService.UpdateProfileSettingsAsync(userId, dto);
            if (!success) return BadRequest("Nije moguće izmeniti podatke.");
            
            return Ok();
        }

    }

    public class BioUpdateDto
    {
        public string Bio { get; set; } = string.Empty;
    }

    public class ProfileSettingsDto
    {
        public string? Username { get; set; }
        public string? Email { get; set; }
        public string? Role { get; set; }
        public string? NewPassword { get; set; } 
    }
}