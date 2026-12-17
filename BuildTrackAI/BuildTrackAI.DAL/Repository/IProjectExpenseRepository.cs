
using BuildTrackAI.DAL.Models;

namespace BuildTrackAI.DAL.Repositories
{
    public interface IProjectExpenseRepository
    {
        Task<ProjectExpense> CreateAsync(ProjectExpense expense);

        Task<List<ProjectExpense>> GetByProjectIdAsync(Guid projectId);

        Task<ProjectExpense?> GetByIdAsync(Guid id);

        Task<ProjectExpense> UpdateAsync(ProjectExpense expense);

        Task<bool> DeleteAsync(Guid id);
    }
}
