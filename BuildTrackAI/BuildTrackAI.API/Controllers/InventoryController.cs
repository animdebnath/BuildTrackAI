
using BuildTrackAI.BLL.Services;
using BuildTrackAI.DAL.Entities;
using Microsoft.AspNetCore.Mvc;

namespace BuildTrackAI.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class InventoryController : ControllerBase
    {
        private readonly IInventoryService _service;

        public InventoryController(IInventoryService service)
        {
            _service = service;
        }

        // GET: api/inventory
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var result = await _service.GetAllAsync();
            return Ok(result);
        }

        // GET: api/inventory/{id}
        [HttpGet("{id:guid}")]
        public async Task<IActionResult> GetById(Guid id)
        {
            var result = await _service.GetByIdAsync(id);

            if (result == null)
                return NotFound("Inventory item not found.");

            return Ok(result);
        }

        // GET: api/inventory/warehouse/{warehouseId}
        [HttpGet("warehouse/{warehouseId:guid}")]
        public async Task<IActionResult> GetByWarehouse(Guid warehouseId)
        {
            var result = await _service.GetByWarehouseIdAsync(warehouseId);
            return Ok(result);
        }

        // POST: api/inventory
        [HttpPost]
        public async Task<IActionResult> Create(InventoryItem item)
        {
            try
            {
                var result = await _service.CreateAsync(item);

                return CreatedAtAction(
                    nameof(GetById),
                    new { id = result.Id },
                    result);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(ex.Message);
            }
        }

        // PUT: api/inventory/{id}
        [HttpPut("{id:guid}")]
        public async Task<IActionResult> Update(
            Guid id,
            InventoryItem item)
        {
            try
            {
                var result = await _service.UpdateAsync(id, item);

                if (!result)
                    return NotFound("Inventory item not found.");

                return Ok("Inventory updated successfully.");
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
        }

        // DELETE: api/inventory/{id}
        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var result = await _service.DeleteAsync(id);

            if (!result)
                return NotFound("Inventory item not found.");

            return Ok("Inventory deleted successfully.");
        }
    }
}
