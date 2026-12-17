
using BuildTrackAI.BLL.DTOs;
using BuildTrackAI.BLL.Interfaces;
using BuildTrackAI.DAL.Models;
using BuildTrackAI.DAL.Repositories;
using Microsoft.AspNetCore.Identity;

namespace BuildTrackAI.BLL.Services
{
    public class ProjectExpenseService : IProjectExpenseService
    {
        private readonly IProjectExpenseRepository _expenseRepository;
        private readonly IProjectRepository _projectRepository;
        private readonly IProjectMemberRepository _projectMemberRepository;
        private readonly UserManager<ApplicationUser> _userManager;

        public ProjectExpenseService(
            IProjectExpenseRepository expenseRepository,
            IProjectRepository projectRepository,
            IProjectMemberRepository projectMemberRepository,
            UserManager<ApplicationUser> userManager)
        {
            _expenseRepository = expenseRepository;
            _projectRepository = projectRepository;
            _projectMemberRepository = projectMemberRepository;
            _userManager = userManager;
        }

        public async Task<ProjectExpenseResponseDto> CreateAsync(
            CreateProjectExpenseDto dto,
            string userId)
        {
            await CheckPermissionAsync(dto.ProjectId, userId, "edit");

            if (dto.Amount <= 0)
                throw new ArgumentException(
                    "Expense amount must be greater than zero.");

            var project = await _projectRepository.GetByIdAsync(dto.ProjectId);
            var user = await _userManager.FindByIdAsync(userId);

            if (user == null)
                throw new UnauthorizedAccessException("User not found.");

            var expense = new ProjectExpense
            {
                ProjectId = dto.ProjectId,
                Project = project,
                ExpenseTitle = dto.ExpenseTitle,
                ExpenseCategory = dto.ExpenseCategory,
                Description = dto.Description,
                Amount = dto.Amount,
                ExpenseDate = dto.ExpenseDate,
                VendorName = dto.VendorName,
                PaymentMethod = dto.PaymentMethod,
                ReceiptUrl = dto.ReceiptUrl,
                Notes = dto.Notes,
                RecordedById = userId,
                RecordedBy = user,
                CreatedAt = DateTime.UtcNow
            };

            await _expenseRepository.CreateAsync(expense);

            return MapToDto(expense);
        }

        public async Task<IEnumerable<ProjectExpenseResponseDto>>
            GetByProjectAsync(Guid projectId, string userId)
        {
            await CheckPermissionAsync(projectId, userId, "view");

            var expenses =
                await _expenseRepository.GetByProjectIdAsync(projectId);

            return expenses.Select(MapToDto).ToList();
        }

        public async Task<ProjectExpenseResponseDto> GetByIdAsync(
            Guid id,
            string userId)
        {
            var expense = await _expenseRepository.GetByIdAsync(id);

            if (expense == null)
                throw new KeyNotFoundException("Project expense not found.");

            await CheckPermissionAsync(expense.ProjectId, userId, "view");

            return MapToDto(expense);
        }

        public async Task<ProjectExpenseResponseDto> UpdateAsync(
            Guid id,
            UpdateProjectExpenseDto dto,
            string userId)
        {
            var expense = await _expenseRepository.GetByIdAsync(id);

            if (expense == null)
                throw new KeyNotFoundException("Project expense not found.");

            await CheckPermissionAsync(expense.ProjectId, userId, "edit");

            if (dto.Amount <= 0)
                throw new ArgumentException(
                    "Expense amount must be greater than zero.");

            expense.ExpenseTitle = dto.ExpenseTitle;
            expense.ExpenseCategory = dto.ExpenseCategory;
            expense.Description = dto.Description;
            expense.Amount = dto.Amount;
            expense.ExpenseDate = dto.ExpenseDate;
            expense.VendorName = dto.VendorName;
            expense.PaymentMethod = dto.PaymentMethod;
            expense.ReceiptUrl = dto.ReceiptUrl;
            expense.Notes = dto.Notes;
            expense.UpdatedAt = DateTime.UtcNow;

            await _expenseRepository.UpdateAsync(expense);

            return MapToDto(expense);
        }

        public async Task<bool> DeleteAsync(Guid id, string userId)
        {
            var expense = await _expenseRepository.GetByIdAsync(id);

            if (expense == null)
                throw new KeyNotFoundException("Project expense not found.");

            await CheckPermissionAsync(expense.ProjectId, userId, "edit");

            return await _expenseRepository.DeleteAsync(id);
        }

        private async Task CheckPermissionAsync(
            Guid projectId,
            string userId,
            string permission)
        {
            var project = await _projectRepository.GetByIdAsync(projectId);

            if (project == null)
                throw new KeyNotFoundException("Project not found.");

            if (project.CreatedById == userId)
                return;

            var member = await _projectMemberRepository
                .GetByProjectAndUserAsync(projectId, userId);

            if (member == null)
                throw new UnauthorizedAccessException(
                    "You are not a member of this project.");

            bool allowed = permission switch
            {
                "view" => member.CanView,
                "edit" => member.CanEdit,
                _ => false
            };

            if (!allowed)
                throw new UnauthorizedAccessException(
                    "You do not have permission to perform this action.");
        }

        private static ProjectExpenseResponseDto MapToDto(
            ProjectExpense expense)
        {
            return new ProjectExpenseResponseDto
            {
                Id = expense.Id,
                ProjectId = expense.ProjectId,
                ProjectName = expense.Project?.ProjectName ?? string.Empty,
                ExpenseTitle = expense.ExpenseTitle,
                ExpenseCategory = expense.ExpenseCategory,
                Description = expense.Description,
                Amount = expense.Amount,
                ExpenseDate = expense.ExpenseDate,
                VendorName = expense.VendorName,
                PaymentMethod = expense.PaymentMethod,
                ReceiptUrl = expense.ReceiptUrl,
                Notes = expense.Notes,
                RecordedById = expense.RecordedById,
                RecordedByName = expense.RecordedBy?.FullName ?? string.Empty,
                CreatedAt = expense.CreatedAt,
                UpdatedAt = expense.UpdatedAt
            };
        }
    }
}
