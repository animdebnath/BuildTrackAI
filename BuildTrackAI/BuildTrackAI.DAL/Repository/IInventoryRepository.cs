
using BuildTrackAI.DAL.Entities;

namespace BuildTrackAI.DAL.Repositories
{
    public interface IInventoryRepository
    {
        Task<List<InventoryItem>> GetAllAsync();

        Task<InventoryItem?> GetByIdAsync(Guid id);

        Task<List<InventoryItem>> GetByWarehouseIdAsync(
            Guid warehouseId);

        Task<InventoryItem?> GetByMaterialAndWarehouseAsync(
            Guid materialId,
            Guid warehouseId);

        Task AddAsync(InventoryItem item);

        void Update(InventoryItem item);

        void Delete(InventoryItem item);

        Task SaveChangesAsync();
    }
}
