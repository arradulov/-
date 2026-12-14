using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OilProductionAPI.Data;
using OilProductionAPI.Models;
using OilProductionAPI.Services;

namespace OilProductionAPI.Controllers
{
    [ApiController]
    [Route("api/oilfields")]
    public class OilFieldsController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly Manager _manager;
        private readonly ILogger<OilFieldsController> _logger;

        public OilFieldsController(AppDbContext context, Manager manager,
            ILogger<OilFieldsController> logger)
        {
            _context = context;
            _manager = manager;
            _logger = logger;
        }

        [HttpGet]
        public List<OilField> GetAll()
        {
            return _context.OilFields.ToList();
        }

        [HttpGet("{id:int}")]
        public ActionResult<OilField> GetById(int id)
        {
            var field = _context.OilFields.Find(id);
            if (field == null)
            {
                return NotFound("Месторождение не найдено.");
            }

            return Ok(field);
        }

        [HttpPost]
        [Authorize(Roles = "admin")]
        public ActionResult<OilField> Create([FromBody] OilField field)
        {
            var error = CheckField(field);
            if (error != null)
            {
                return error;
            }

            field.Id = 0;
            _context.OilFields.Add(field);
            _context.SaveChanges();
            _logger.LogInformation("Добавлено месторождение {Id}", field.Id);

            return CreatedAtAction(nameof(GetById), new { id = field.Id }, field);
        }

        [HttpPut("{id:int}")]
        [Authorize(Roles = "admin")]
        public IActionResult Update(int id, [FromBody] OilField field)
        {
            var existing = _context.OilFields.Find(id);
            if (existing == null)
            {
                return NotFound("Месторождение не найдено.");
            }

            var error = CheckField(field);
            if (error != null)
            {
                return error;
            }

            if (_context.Wells.Any(w => w.OilFieldId == id
                && w.CommissioningDate.Year < field.DiscoveryYear))
            {
                return Conflict("Скважина введена в эксплуатацию раньше указанного года открытия.");
            }

            if (field.CalculateRemainingReserves(_manager.GetTotalProduction(id)) < 0)
            {
                return Conflict("Запасы не могут быть меньше уже добытого объёма нефти.");
            }

            existing.Name = field.Name;
            existing.Region = field.Region;
            existing.DiscoveryYear = field.DiscoveryYear;
            existing.InitialReserves = field.InitialReserves;

            _context.SaveChanges();
            _logger.LogInformation("Изменено месторождение {Id}", id);
            return NoContent();
        }

        [HttpDelete("{id:int}")]
        [Authorize(Roles = "admin")]
        public IActionResult Delete(int id)
        {
            var field = _context.OilFields.Find(id);
            if (field == null)
            {
                return NotFound("Месторождение не найдено.");
            }

            if (_context.Wells.Any(well => well.OilFieldId == id))
            {
                return Conflict("Нельзя удалить месторождение, в котором есть скважины.");
            }

            _context.OilFields.Remove(field);
            _context.SaveChanges();
            _logger.LogInformation("Удалено месторождение {Id}", id);
            return NoContent();
        }

        private ActionResult? CheckField(OilField field)
        {
            if (string.IsNullOrWhiteSpace(field.Name) || string.IsNullOrWhiteSpace(field.Region))
            {
                return BadRequest("Укажите название месторождения и регион.");
            }

            if (field.DiscoveryYear < 1 || field.DiscoveryYear > DateTime.Today.Year)
            {
                return BadRequest("Укажите год открытия от 1 до текущего года.");
            }

            if (!double.IsFinite(field.InitialReserves) || field.InitialReserves <= 0)
            {
                return BadRequest("Начальные запасы должны быть больше нуля.");
            }

            return null;
        }
    }
}
