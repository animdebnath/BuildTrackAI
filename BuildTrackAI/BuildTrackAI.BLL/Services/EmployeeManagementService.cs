
using BuildTrackAI.BLL.DTOs;
using BuildTrackAI.BLL.Interfaces;
using BuildTrackAI.DAL.Models;
using Microsoft.AspNetCore.Identity;

namespace BuildTrackAI.BLL.Services
{
    public class EmployeeManagementService : IEmployeeManagementService
    {
        private readonly UserManager<ApplicationUser> _userManager;

        private static readonly string[] AllowedRoles =
        {
            "Admin",
            "CEO",
            "SeniorEngineer",
            "SiteEngineer"
        };

        public EmployeeManagementService(
            UserManager<ApplicationUser> userManager)
        {
            _userManager = userManager;
        }

        public async Task<EmployeeResponseDto> CreateEmployeeAsync(
            CreateEmployeeRequestDto request)
        {
            if (!AllowedRoles.Contains(request.Role))
            {
                throw new InvalidOperationException("Invalid employee role.");
            }

            var existingUser = await _userManager.FindByEmailAsync(
                request.Email
            );

            if (existingUser != null)
            {
                throw new InvalidOperationException(
                    "Email is already registered."
                );
            }

            var user = new ApplicationUser
            {
                UserName = request.Email,
                Email = request.Email,
                FullName = request.FullName,
                EmailConfirmed = true,
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            };

            var createResult = await _userManager.CreateAsync(
                user,
                request.Password
            );

            if (!createResult.Succeeded)
            {
                throw new InvalidOperationException(
                    string.Join("; ", createResult.Errors.Select(
                        error => error.Description
                    ))
                );
            }

            var roleResult = await _userManager.AddToRoleAsync(
                user,
                request.Role
            );

            if (!roleResult.Succeeded)
            {
                await _userManager.DeleteAsync(user);

                throw new InvalidOperationException(
                    string.Join("; ", roleResult.Errors.Select(
                        error => error.Description
                    ))
                );
            }

            return await MapEmployeeAsync(user);
        }

        public async Task<List<EmployeeResponseDto>> GetAllEmployeesAsync()
        {
            var users = _userManager.Users
                .OrderBy(user => user.FullName)
                .ToList();

            var employees = new List<EmployeeResponseDto>();

            foreach (var user in users)
            {
                employees.Add(await MapEmployeeAsync(user));
            }

            return employees;
        }


        public async Task<bool> UpdateEmployeeStatusAsync(
            string userId,
            bool isActive)
        {
            var user = await _userManager.FindByIdAsync(userId);

            if (user == null)
            {
                return false;
            }

            // Prevent deactivating the last active Admin
            if (!isActive && user.IsActive &&
                await _userManager.IsInRoleAsync(user, "Admin"))
            {
                var admins = await _userManager.GetUsersInRoleAsync("Admin");

                var activeAdminCount = admins.Count(admin => admin.IsActive);

                if (activeAdminCount <= 1)
                {
                    throw new InvalidOperationException(
                        "The last active Admin cannot be deactivated."
                    );
                }
            }

            user.IsActive = isActive;

            var result = await _userManager.UpdateAsync(user);

            return result.Succeeded;
        }



        public async Task<bool> UpdateEmployeeRoleAsync(
            string userId,
            string newRole)
        {
            if (!AllowedRoles.Contains(newRole))
            {
                throw new InvalidOperationException("Invalid employee role.");
            }

            var user = await _userManager.FindByIdAsync(userId);

            if (user == null)
            {
                return false;
            }

            var oldRoles = await _userManager.GetRolesAsync(user);

            if (oldRoles.Count == 1 && oldRoles[0] == newRole)
            {
                return true;
            }

            // Prevent demoting the last active Admin
            if (user.IsActive &&
                oldRoles.Contains("Admin") &&
                newRole != "Admin")
            {
                var admins = await _userManager.GetUsersInRoleAsync("Admin");

                var activeAdminCount = admins.Count(admin => admin.IsActive);

                if (activeAdminCount <= 1)
                {
                    throw new InvalidOperationException(
                        "The last active Admin cannot be demoted."
                    );
                }
            }

            var removeResult = await _userManager.RemoveFromRolesAsync(
                user,
                oldRoles
            );

            if (!removeResult.Succeeded)
            {
                throw new InvalidOperationException(
                    string.Join("; ", removeResult.Errors.Select(
                        error => error.Description
                    ))
                );
            }

            var addResult = await _userManager.AddToRoleAsync(
                user,
                newRole
            );

            if (!addResult.Succeeded)
            {
                if (oldRoles.Any())
                {
                    await _userManager.AddToRolesAsync(user, oldRoles);
                }

                throw new InvalidOperationException(
                    string.Join("; ", addResult.Errors.Select(
                        error => error.Description
                    ))
                );
            }

            return true;
        }


        private async Task<EmployeeResponseDto> MapEmployeeAsync(
            ApplicationUser user)
        {
            var roles = await _userManager.GetRolesAsync(user);

            return new EmployeeResponseDto
            {
                Id = user.Id,
                FullName = user.FullName,
                Email = user.Email ?? string.Empty,
                PhoneNumber = user.PhoneNumber,
                IsActive = user.IsActive,
                CreatedAt = user.CreatedAt,
                Roles = roles.ToList()
            };
        }
    }
}
