
using BuildTrackAI.DAL.EF;
using BuildTrackAI.DAL.Entities;
using Microsoft.EntityFrameworkCore;

namespace BuildTrackAI.DAL.Repositories
{
    public class InventoryRepository : IInventoryRepository
    {
        private readonly ApplicationDbContext _context;

        public InventoryRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<List<InventoryItem>> GetAllAsync()
        {
            return await _context.InventoryItems
                .Include(i => i.Material)
                .Include(i => i.Warehouse)
                .OrderByDescending(i => i.CreatedAt)
                .ToListAsync();
        }

        public async Task<InventoryItem?> GetByIdAsync(Guid id)
        {
            return await _context.InventoryItems
                .Include(i => i.Material)
                .Include(i => i.Warehouse)
                .FirstOrDefaultAsync(i => i.Id == id);
        }

        public async Task<List<InventoryItem>> GetByWarehouseIdAsync(
            Guid warehouseId)
        {
            return await _context.InventoryItems
                .Include(i => i.Material)
                .Include(i => i.Warehouse)
                .Where(i => i.WarehouseId == warehouseId)
                .ToListAsync();
        }

        public async Task<InventoryItem?> GetByMaterialAndWarehouseAsync(
            Guid materialId,
            Guid warehouseId)
        {
            return await _context.InventoryItems
                .FirstOrDefaultAsync(i =>
                    i.MaterialId == materialId &&
                    i.WarehouseId == warehouseId);
        }

        public async Task AddAsync(InventoryItem item)
        {
            await _context.InventoryItems.AddAsync(item);
        }

        public void Update(InventoryItem item)
        {
            _context.InventoryItems.Update(item);
        }

        public void Delete(InventoryItem item)
        {
            _context.InventoryItems.Remove(item);
        }

        public async Task SaveChangesAsync()
        {
            await _context.SaveChangesAsync();
        }
    }
}
