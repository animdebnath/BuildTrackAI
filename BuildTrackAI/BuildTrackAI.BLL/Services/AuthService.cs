
using BuildTrackAI.BLL.DTOs;
using BuildTrackAI.BLL.Interfaces;
using BuildTrackAI.DAL.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace BuildTrackAI.BLL.Services
{
    public class AuthService : IAuthService
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IConfiguration _configuration;

        public AuthService(
            UserManager<ApplicationUser> userManager,
            IConfiguration configuration)
        {
            _userManager = userManager;
            _configuration = configuration;
        }

        public async Task<AuthResponseDto> RegisterAsync(
            RegisterRequestDto request)
        {
            var existingUser = await _userManager.FindByEmailAsync(
                request.Email
            );

            if (existingUser != null)
            {
                return new AuthResponseDto
                {
                    Success = false,
                    Message = "Email is already registered."
                };
            }

            var user = new ApplicationUser
            {
                UserName = request.Email,
                Email = request.Email,
                FullName = request.FullName,
                CreatedAt = DateTime.UtcNow,
                IsActive = true
            };

            var result = await _userManager.CreateAsync(
                user,
                request.Password
            );

            if (!result.Succeeded)
            {
                return new AuthResponseDto
                {
                    Success = false,
                    Message = string.Join(
                        "; ",
                        result.Errors.Select(error => error.Description)
                    )
                };
            }

            var roleResult = await _userManager.AddToRoleAsync(
                user,
                "SiteEngineer"
            );

            if (!roleResult.Succeeded)
            {
                await _userManager.DeleteAsync(user);

                return new AuthResponseDto
                {
                    Success = false,
                    Message = string.Join(
                        "; ",
                        roleResult.Errors.Select(error => error.Description)
                    )
                };
            }

            return await GenerateAuthResponseAsync(
                user,
                "Registration successful."
            );
        }



        public async Task<AuthResponseDto> LoginAsync(
            LoginRequestDto request)
        {
            var user = await _userManager.FindByEmailAsync(
                request.Email
            );

            if (user == null)
            {
                return new AuthResponseDto
                {
                    Success = false,
                    Message = "Invalid email or password."
                };
            }

            if (!user.IsActive)
            {
                return new AuthResponseDto
                {
                    Success = false,
                    Message = "Your account is inactive."
                };
            }

            var isPasswordValid =
                await _userManager.CheckPasswordAsync(
                    user,
                    request.Password
                );

            if (!isPasswordValid)
            {
                return new AuthResponseDto
                {
                    Success = false,
                    Message = "Invalid email or password."
                };
            }

            return await GenerateAuthResponseAsync(
                user,
                "Login successful."
            );
        }



        private async Task<AuthResponseDto> GenerateAuthResponseAsync(
            ApplicationUser user,
            string message)
        {
            var secret = _configuration["Jwt:Secret"]
                ?? throw new InvalidOperationException(
                    "JWT Secret is missing."
                );

            var issuer = _configuration["Jwt:Issuer"]
                ?? throw new InvalidOperationException(
                    "JWT Issuer is missing."
                );

            var audience = _configuration["Jwt:Audience"]
                ?? throw new InvalidOperationException(
                    "JWT Audience is missing."
                );

            var expirationMinutes = int.TryParse(
                    
            _configuration["Jwt:ExpirationMinutes"],
            out var minutes
            )
            ? minutes
            : 60;

            if (expirationMinutes <= 0)
            {
                throw new InvalidOperationException(
                    "JWT ExpirationMinutes must be greater than zero."
                );
            }

            var key = new SymmetricSecurityKey(
                Convert.FromBase64String(secret)
            );

            var credentials = new SigningCredentials(
                key,
                SecurityAlgorithms.HmacSha256
            );

            var roles = await _userManager.GetRolesAsync(user);

            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id),
                new Claim(ClaimTypes.Name, user.FullName),
                new Claim(ClaimTypes.Email, user.Email ?? string.Empty),
                new Claim(JwtRegisteredClaimNames.Jti,
                    Guid.NewGuid().ToString())
            };

            claims.AddRange(
                roles.Select(role =>
                    new Claim(ClaimTypes.Role, role))
            );

            var expiresAt = DateTime.UtcNow.AddMinutes(
                expirationMinutes
            );

            var token = new JwtSecurityToken(
                issuer: issuer,
                audience: audience,
                claims: claims,
                expires: expiresAt,
                signingCredentials: credentials
            );

            return new AuthResponseDto
            {
                Success = true,
                Message = message,
                Token = new JwtSecurityTokenHandler()
                    .WriteToken(token),
                ExpiresAt = expiresAt,
                UserId = user.Id,
                FullName = user.FullName,
                Email = user.Email ?? string.Empty,
                Roles = roles.ToList()
            };
        }

        public async Task<bool> ChangePasswordAsync(
            string userId,
            ChangePasswordRequestDto request)
        {
            var user = await _userManager.FindByIdAsync(userId);

            if (user == null || !user.IsActive)
            {
                return false;
            }

            var result = await _userManager.ChangePasswordAsync(
                user,
                request.CurrentPassword,
                request.NewPassword
            );

            return result.Succeeded;
        }

    }

}
