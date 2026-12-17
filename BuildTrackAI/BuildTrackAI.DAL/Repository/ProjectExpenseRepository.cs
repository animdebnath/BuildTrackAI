
using BuildTrackAI.DAL.EF;
using BuildTrackAI.DAL.Models;
using Microsoft.EntityFrameworkCore;

namespace BuildTrackAI.DAL.Repositories
{
    public class ProjectExpenseRepository : IProjectExpenseRepository
    {
        private readonly ApplicationDbContext _context;

        public ProjectExpenseRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<ProjectExpense> CreateAsync(
            ProjectExpense expense)
        {
            await _context.ProjectExpenses.AddAsync(expense);
            await _context.SaveChangesAsync();

            return expense;
        }

        public async Task<List<ProjectExpense>> GetByProjectIdAsync(
            Guid projectId)
        {
            return await _context.ProjectExpenses
                .Include(e => e.Project)
                .Include(e => e.RecordedBy)
                .Where(e => e.ProjectId == projectId)
                .OrderByDescending(e => e.ExpenseDate)
                .ToListAsync();
        }

        public async Task<ProjectExpense?> GetByIdAsync(Guid id)
        {
            return await _context.ProjectExpenses
                .Include(e => e.Project)
                .Include(e => e.RecordedBy)
                .FirstOrDefaultAsync(e => e.Id == id);
        }

        public async Task<ProjectExpense> UpdateAsync(
            ProjectExpense expense)
        {
            _context.ProjectExpenses.Update(expense);
            await _context.SaveChangesAsync();

            return expense;
        }

        public async Task<bool> DeleteAsync(Guid id)
        {
            var expense = await _context.ProjectExpenses
                .FirstOrDefaultAsync(e => e.Id == id);

            if (expense == null)
                return false;

            _context.ProjectExpenses.Remove(expense);
            await _context.SaveChangesAsync();

            return true;
        }
    }
}
