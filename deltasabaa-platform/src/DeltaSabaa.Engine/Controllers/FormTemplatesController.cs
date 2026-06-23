using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using DeltaSabaa.Infrastructure.Data;
using DeltaSabaa.Infrastructure.Forms;
using DeltaSabaa.Infrastructure.Security;

namespace DeltaSabaa.Engine.Controllers
{
    [ApiController][Route("api/[controller]")][Authorize]
    public class FormTemplatesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly ILogger<FormTemplatesController> _logger;
        public FormTemplatesController(ApplicationDbContext context, ILogger<FormTemplatesController> logger)
        { _context = context; _logger = logger; }

        [HttpGet][RequirePermission("forms:read")]
        public async Task<IActionResult> GetTemplates([FromQuery] bool includeInactive = false)
        {
            var query = _context.FormTemplates.AsNoTracking();
            if (!includeInactive) query = query.Where(t => t.IsActive);
            var templates = await query.OrderBy(t => t.Name)
                .Select(t => new { t.Id, t.Code, t.Name, t.Description, t.RequiredPermission, t.Version, t.IsActive, FieldCount = t.Schema.Fields.Count, t.CreatedAt })
                .ToListAsync();
            return Ok(templates);
        }

        [HttpGet("{code}")][RequirePermission("forms:read")]
        public async Task<IActionResult> GetTemplate(string code)
        {
            var template = await _context.FormTemplates.AsNoTracking()
                .FirstOrDefaultAsync(t => t.Code == code && t.IsActive);
            if (template == null) return NotFound(new { message = "Form template not found" });
            return Ok(template);
        }

        [HttpPost][RequirePermission("forms:admin")]
        public async Task<IActionResult> CreateTemplate([FromBody] FormTemplate template)
        {
            if (await _context.FormTemplates.AnyAsync(t => t.Code == template.Code))
                return Conflict(new { message = "Template code already exists" });
            template.Id = Guid.NewGuid(); template.CreatedAt = DateTime.UtcNow; template.Version = 1;
            _context.FormTemplates.Add(template); await _context.SaveChangesAsync();
            _logger.LogInformation("Form template created: {Code}", template.Code);
            return CreatedAtAction(nameof(GetTemplate), new { code = template.Code }, template);
        }

        [HttpPut("{id:guid}")][RequirePermission("forms:admin")]
        public async Task<IActionResult> UpdateTemplate(Guid id, [FromBody] FormTemplate update)
        {
            var existing = await _context.FormTemplates.FindAsync(id);
            if (existing == null) return NotFound();
            existing.Version++; existing.Name = update.Name; existing.Description = update.Description;
            existing.Schema = update.Schema; existing.UiConfig = update.UiConfig;
            existing.RequiredPermission = update.RequiredPermission; existing.SubmitPermission = update.SubmitPermission;
            existing.UpdatedAt = DateTime.UtcNow; await _context.SaveChangesAsync();
            _logger.LogInformation("Form template updated: {Code} -> v{Version}", existing.Code, existing.Version);
            return Ok(existing);
        }

        [HttpDelete("{id:guid}")][RequirePermission("forms:admin")]
        public async Task<IActionResult> DeleteTemplate(Guid id)
        {
            var template = await _context.FormTemplates.FindAsync(id);
            if (template == null) return NotFound();
            template.IsActive = false; template.UpdatedAt = DateTime.UtcNow; await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}
