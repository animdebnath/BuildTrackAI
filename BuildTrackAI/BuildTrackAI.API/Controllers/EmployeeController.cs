
using BuildTrackAI.BLL.DTOs;
using BuildTrackAI.BLL.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using System.ComponentModel.DataAnnotations;

namespace BuildTrackAI.API.Controllers
{
    [ApiController]
    [Route("api/employees")]
    [Authorize(Roles = "Admin")]
    public class EmployeeController : ControllerBase
    {
        private readonly IEmployeeManagementService _employeeService;

        public EmployeeController(
            IEmployeeManagementService employeeService)
        {
            _employeeService = employeeService;
        }

        // POST: api/employees
        // Create a new employee account
        [HttpPost]
        public async Task<IActionResult> CreateEmployee(
            [FromBody] CreateEmployeeRequestDto request)
        {
            try
            {
                var employee = await _employeeService.CreateEmployeeAsync(
                    request
                );

                return Ok(new
                {
                    success = true,
                    message = "Employee created successfully.",
                    data = employee
                });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }

        // GET: api/employees
        // Get all employees
        [HttpGet]
        public async Task<IActionResult> GetAllEmployees()
        {
            var employees = await _employeeService.GetAllEmployeesAsync();

            return Ok(new
            {
                success = true,
                message = "Employees loaded successfully.",
                data = employees
            });
        }

        // PUT: api/employees/{userId}/status
        // Activate or deactivate an employee
        [HttpPut("{userId}/status")]
        public async Task<IActionResult> UpdateEmployeeStatus(
            string userId,
            [FromBody] UpdateEmployeeStatusDto request)
        {
            var currentUserId = User.FindFirstValue(
                ClaimTypes.NameIdentifier
            );

            // Prevent Admin from deactivating their own account
            if (currentUserId == userId && !request.IsActive)
            {
                return BadRequest(new
                {
                    success = false,
                    message = "You cannot deactivate your own account."
                });
            }

            try
            {
                var result = await _employeeService.UpdateEmployeeStatusAsync(
                    userId,
                    request.IsActive
                );

                if (!result)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Employee not found or update failed."
                    });
                }

                return Ok(new
                {
                    success = true,
                    message = "Employee status updated successfully."
                });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }

        // PUT: api/employees/{userId}/role
        // Update employee's Identity role
        [HttpPut("{userId}/role")]
        public async Task<IActionResult> UpdateEmployeeRole(
            string userId,
            [FromBody] UpdateEmployeeRoleDto request)
        {
            var currentUserId = User.FindFirstValue(
                ClaimTypes.NameIdentifier
            );

            // Prevent Admin from changing their own role
            if (currentUserId == userId)
            {
                return BadRequest(new
                {
                    success = false,
                    message = "You cannot change your own role."
                });
            }

            try
            {
                var result = await _employeeService.UpdateEmployeeRoleAsync(
                    userId,
                    request.Role
                );

                if (!result)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Employee not found."
                    });
                }

                return Ok(new
                {
                    success = true,
                    message = "Employee role updated successfully."
                });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }
    }

    // Request DTOs for employee updates

    public class UpdateEmployeeStatusDto
    {
        public bool IsActive { get; set; }
    }

    public class UpdateEmployeeRoleDto
    {
        [Required]
        public string Role { get; set; } = string.Empty;
    }
}
