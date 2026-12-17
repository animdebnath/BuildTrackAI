
using Microsoft.AspNetCore.Identity;

namespace BuildTrackAI.API.Extensions
{
    public static class IdentitySeeder
    {
        public static async Task SeedRolesAsync(
            IServiceProvider serviceProvider)
        {
            using var scope = serviceProvider.CreateScope();

            var roleManager = scope.ServiceProvider
                .GetRequiredService<RoleManager<IdentityRole>>();

            string[] roles =
            {
                "Admin",
                "CEO",
                "SeniorEngineer",
                "SiteEngineer",

    // Legacy roles — temporary, existing registration
    // and accounts যেন এখনই break না করে।
                "ProjectManager",
                "Worker",
                "User"
};

            foreach (var role in roles)
            {
                var roleExists =
                    await roleManager.RoleExistsAsync(role);

                if (!roleExists)
                {
                    await roleManager.CreateAsync(
                        new IdentityRole(role)
                    );
                }
            }
        }
    }
}
