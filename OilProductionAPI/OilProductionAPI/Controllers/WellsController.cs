using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OilProductionAPI.Data;
using OilProductionAPI.Models;
using OilProductionAPI.Services;

namespace OilProductionAPI.Controllers
{
    [ApiController]
    [Route("api/wells")]
    public class WellsController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly Manager _manager;
        private readonly ILogger<WellsController> _logger;

        public WellsController(AppDbContext context, Manager manager, ILogger<WellsController> logger)
        {
            _context = context;
            _manager = manager;
            _logger = logger;
        }

        [HttpGet]
        public List<Well> GetAll()
        {
            return _context.Wells.ToList();
        }

        [HttpGet("{id:int}")]
        public ActionResult<Well> GetById(int id)
        {
            var well = _context.Wells.Find(id);
            if (well == null)
            {
                return NotFound("Скважина не найдена.");
            }

            return Ok(well);
        }

        [HttpPost]
        [Authorize(Roles = "admin")]
        public ActionResult<Well> Create([FromBody] Well well)
        {
            well.Id = 0;
            var error = CheckWell(well);
            if (error != null)
            {
                return error;
            }

            _context.Wells.Add(well);
            _context.SaveChanges();
            _logger.LogInformation("Добавлена скважина {Id} на месторождении {FieldId}",
                well.Id, well.OilFieldId);

            return CreatedAtAction(nameof(GetById), new { id = well.Id }, well);
        }

        [HttpPut("{id:int}")]
        [Authorize(Roles = "admin")]
        public IActionResult Update(int id, [FromBody] Well well)
        {
            var existing = _context.Wells.Find(id);
            if (existing == null)
            {
                return NotFound("Скважина не найдена.");
            }

            well.Id = id;
            var error = CheckWell(well);
            if (error != null)
            {
                return error;
            }

            if (_context.ProductionRecords.Any(r => r.WellId == id && r.Date < well.CommissioningDate))
            {
                return Conflict("Есть записи о добыче до указанной даты ввода скважины.");
            }

            if (existing.OilFieldId != well.OilFieldId
                && _context.ProductionRecords.Any(r => r.WellId == id))
            {
                return Conflict("Нельзя перенести скважину с историей добычи на другое месторождение.");
            }

            existing.OilFieldId = well.OilFieldId;
            existing.Number = well.Number;
            existing.Depth = well.Depth;
            existing.CommissioningDate = well.CommissioningDate;

            _context.SaveChanges();
            _logger.LogInformation("Изменена скважина {Id}", id);
            return NoContent();
        }

        [HttpDelete("{id:int}")]
        [Authorize(Roles = "admin")]
        public IActionResult Delete(int id)
        {
            var well = _context.Wells.Find(id);
            if (well == null)
            {
                return NotFound("Скважина не найдена.");
            }

            if (_context.ProductionRecords.Any(record => record.WellId == id))
            {
                return Conflict("Нельзя удалить скважину с записями о добыче.");
            }

            _context.Wells.Remove(well);
            _context.SaveChanges();
            _logger.LogInformation("Удалена скважина {Id}", id);
            return NoContent();
        }

        [HttpPut("{id:int}/start")]
        [Authorize(Roles = "admin")]
        public ActionResult<Well> Start(int id)
        {
            return ChangeStatus(id, well => well.Start());
        }

        [HttpPut("{id:int}/stop")]
        [Authorize(Roles = "admin")]
        public ActionResult<Well> Stop(int id)
        {
            return ChangeStatus(id, well => well.Stop());
        }

        [HttpPut("{id:int}/maintenance")]
        [Authorize(Roles = "admin")]
        public ActionResult<Well> StartMaintenance(int id)
        {
            return ChangeStatus(id, well => well.StartMaintenance());
        }

        [HttpPut("{id:int}/finish-maintenance")]
        [Authorize(Roles = "admin")]
        public ActionResult<Well> FinishMaintenance(int id)
        {
            return ChangeStatus(id, well => well.FinishMaintenance());
        }

        private ActionResult<Well> ChangeStatus(int id, Action<Well> operation)
        {
            try
            {
                return Ok(_manager.ChangeStatus(id, operation));
            }
            catch (KeyNotFoundException exception)
            {
                return NotFound(exception.Message);
            }
            catch (InvalidOperationException exception)
            {
                _logger.LogWarning("Скважина {Id}. {Reason}", id, exception.Message);
                return Conflict(exception.Message);
            }
        }

        private ActionResult? CheckWell(Well well)
        {
            if (string.IsNullOrWhiteSpace(well.Number))
            {
                return BadRequest("Укажите номер скважины.");
            }

            if (!double.IsFinite(well.Depth) || well.Depth <= 0)
            {
                return BadRequest("Глубина должна быть больше нуля.");
            }

            var field = _context.OilFields.Find(well.OilFieldId);
            if (field == null)
            {
                return NotFound("Месторождение не найдено.");
            }

            if (well.CommissioningDate == default || well.CommissioningDate.Year < field.DiscoveryYear
                || well.CommissioningDate > DateOnly.FromDateTime(DateTime.Today))
            {
                return BadRequest("Дата ввода должна быть между годом открытия и сегодняшним днём.");
            }

            well.Number = well.Number.Trim();
            if (_context.Wells.Any(w => w.OilFieldId == well.OilFieldId
                && w.Number == well.Number && w.Id != well.Id))
            {
                return Conflict("На этом месторождении уже есть скважина с таким номером.");
            }

            return null;
        }
    }
}
