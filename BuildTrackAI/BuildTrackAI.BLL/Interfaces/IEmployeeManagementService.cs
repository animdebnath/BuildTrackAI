
using BuildTrackAI.BLL.DTOs;

namespace BuildTrackAI.BLL.Interfaces
{
    public interface IEmployeeManagementService
    {
        Task<EmployeeResponseDto> CreateEmployeeAsync(
            CreateEmployeeRequestDto request
        );

        Task<List<EmployeeResponseDto>> GetAllEmployeesAsync();

        Task<bool> UpdateEmployeeStatusAsync(
            string userId,
            bool isActive
        );

        Task<bool> UpdateEmployeeRoleAsync(
            string userId,
            string newRole
        );
    }
}
