
using BuildTrackAI.DAL.Models;
using Microsoft.AspNetCore.Identity;

namespace BuildTrackAI.API.Extensions
{
    public static class AdminSeeder
    {
        public static async Task SeedAdminAsync(
            IServiceProvider serviceProvider,
            IConfiguration configuration)
        {
            var adminEmail = configuration["Admin:Email"];
            var adminFullName = configuration["Admin:FullName"];

            if (string.IsNullOrWhiteSpace(adminEmail) ||
                string.IsNullOrWhiteSpace(adminFullName))
            {
                throw new InvalidOperationException(
                    "Admin email or full name is missing from configuration."
                );
            }

            using var scope = serviceProvider.CreateScope();

            var userManager = scope.ServiceProvider
                .GetRequiredService<UserManager<ApplicationUser>>();

            var user = await userManager.FindByEmailAsync(adminEmail);

            // Create Admin only if the account does not exist.
            if (user == null)
            {
                var adminPassword = configuration["Admin:Password"];

                if (string.IsNullOrWhiteSpace(adminPassword))
                {
                    throw new InvalidOperationException(
                        "Admin password is required to create the initial Admin account."
                    );
                }

                user = new ApplicationUser
                {
                    UserName = adminEmail,
                    Email = adminEmail,
                    FullName = adminFullName,
                    EmailConfirmed = true,
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow
                };

                var createResult = await userManager.CreateAsync(
                    user, adminPassword
                );

                if (!createResult.Succeeded)
                {
                    throw new InvalidOperationException(
                        string.Join("; ", createResult.Errors.Select(
                            error => error.Description
                        ))
                    );
                }
            }

            // Ensure the account has Admin role.
            if (!await userManager.IsInRoleAsync(user, "Admin"))
            {
                var roleResult = await userManager.AddToRoleAsync(
                    user, "Admin"
                );

                if (!roleResult.Succeeded)
                {
                    throw new InvalidOperationException(
                        string.Join("; ", roleResult.Errors.Select(
                            error => error.Description
                        ))
                    );
                }
            }
        }
    }
}
