using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OilProductionAPI.Data;
using OilProductionAPI.Models;
using OilProductionAPI.Services;

namespace OilProductionAPI.Controllers
{
    [ApiController]
    [Route("api/productionrecords")]
    public class ProductionRecordsController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly Manager _manager;
        private readonly ILogger<ProductionRecordsController> _logger;

        public ProductionRecordsController(AppDbContext context, Manager manager,
            ILogger<ProductionRecordsController> logger)
        {
            _context = context;
            _manager = manager;
            _logger = logger;
        }

        [HttpGet]
        public List<ProductionRecord> GetAll()
        {
            return _context.ProductionRecords.ToList();
        }

        [HttpGet("{id:int}")]
        public ActionResult<ProductionRecord> GetById(int id)
        {
            var record = _context.ProductionRecords.Find(id);
            if (record == null)
            {
                return NotFound("Запись о добыче не найдена.");
            }

            return Ok(record);
        }

        [HttpPost]
        [Authorize(Roles = "admin")]
        public ActionResult<ProductionRecord> Create([FromBody] ProductionRecord record)
        {
            record.Id = 0;
            var error = CheckRecord(record);
            if (error != null)
            {
                return error;
            }

            _context.ProductionRecords.Add(record);
            _context.SaveChanges();
            _logger.LogInformation("Добавлена запись о добыче {Id} для скважины {WellId}",
                record.Id, record.WellId);

            return CreatedAtAction(nameof(GetById), new { id = record.Id }, record);
        }

        [HttpPut("{id:int}")]
        [Authorize(Roles = "admin")]
        public IActionResult Update(int id, [FromBody] ProductionRecord record)
        {
            var existing = _context.ProductionRecords.Find(id);
            if (existing == null)
            {
                return NotFound("Запись о добыче не найдена.");
            }

            record.Id = id;
            var error = CheckRecord(record);
            if (error != null)
            {
                return error;
            }

            existing.WellId = record.WellId;
            existing.Date = record.Date;
            existing.OilVolume = record.OilVolume;
            existing.WaterVolume = record.WaterVolume;
            existing.GasVolume = record.GasVolume;
            existing.WorkingHours = record.WorkingHours;

            _context.SaveChanges();
            _logger.LogInformation("Изменена запись о добыче {Id}", id);
            return NoContent();
        }

        [HttpDelete("{id:int}")]
        [Authorize(Roles = "admin")]
        public IActionResult Delete(int id)
        {
            var record = _context.ProductionRecords.Find(id);
            if (record == null)
            {
                return NotFound("Запись о добыче не найдена.");
            }

            _context.ProductionRecords.Remove(record);
            _context.SaveChanges();
            _logger.LogInformation("Удалена запись о добыче {Id}", id);
            return NoContent();
        }

        private ActionResult? CheckRecord(ProductionRecord record)
        {
            if (!double.IsFinite(record.OilVolume) || !double.IsFinite(record.WaterVolume)
                || !double.IsFinite(record.GasVolume)
                || record.OilVolume < 0 || record.WaterVolume < 0 || record.GasVolume < 0)
            {
                return BadRequest("Объёмы нефти, воды и газа должны быть неотрицательными числами.");
            }

            if (!double.IsFinite(record.WorkingHours) || record.WorkingHours < 0 || record.WorkingHours > 24)
            {
                return BadRequest("Время работы должно быть от 0 до 24 часов.");
            }

            if (record.WorkingHours == 0 && (record.CalculateLiquidVolume() > 0 || record.GasVolume > 0))
            {
                return BadRequest("При нулевом времени работы добыча должна быть нулевой.");
            }

            var well = _context.Wells.Find(record.WellId);
            if (well == null)
            {
                return NotFound("Скважина не найдена.");
            }

            // Текущий статус скважины не определяет, работала ли она в прошлом.
            if (record.Date < well.CommissioningDate || record.Date > DateOnly.FromDateTime(DateTime.Today))
            {
                return BadRequest("Дата добычи должна быть между вводом скважины и сегодняшним днём.");
            }

            if (_context.ProductionRecords.Any(r => r.WellId == record.WellId
                && r.Date == record.Date && r.Id != record.Id))
            {
                return Conflict("За эту дату уже есть запись для выбранной скважины.");
            }

            var field = _context.OilFields.Find(well.OilFieldId)!;
            double total = _manager.GetTotalProduction(field.Id, record.Id) + record.OilVolume;
            if (field.CalculateRemainingReserves(total) < 0)
            {
                return Conflict("Суммарная добыча нефти превышает запасы месторождения.");
            }

            return null;
        }
    }
}
