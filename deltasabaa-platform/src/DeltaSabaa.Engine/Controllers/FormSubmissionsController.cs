using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using DeltaSabaa.Infrastructure.Data;
using DeltaSabaa.Infrastructure.Forms;
using DeltaSabaa.Infrastructure.Security;
using System.Security.Claims;

namespace DeltaSabaa.Engine.Controllers
{
    [ApiController][Route("api/[controller]")][Authorize]
    public class FormSubmissionsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly ILogger<FormSubmissionsController> _logger;
        public FormSubmissionsController(ApplicationDbContext context, ILogger<FormSubmissionsController> logger)
        { _context = context; _logger = logger; }

        [HttpPost("{templateCode}")]
        public async Task<IActionResult> Submit(string templateCode, [FromBody] Dictionary<string, object> data)
        {
            var template = await _context.FormTemplates.AsNoTracking()
                .FirstOrDefaultAsync(t => t.Code == templateCode && t.IsActive);
            if (template == null) return NotFound(new { message = "Form template not found" });
            var validationErrors = ValidateAgainstSchema(data, template.Schema);
            if (validationErrors.Any()) return BadRequest(new { errors = validationErrors });
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "anonymous";
            var submission = new FormSubmission
            {
                Id = Guid.NewGuid(), FormTemplateId = template.Id, TemplateVersion = template.Version,
                Data = data, Status = SubmissionStatus.Pending, SubmittedBy = userId,
                SubmittedAt = DateTime.UtcNow, CreatedAt = DateTime.UtcNow
            };
            _context.FormSubmissions.Add(submission); await _context.SaveChangesAsync();
            _logger.LogInformation("Form submitted: {TemplateCode} by {User}", templateCode, userId);
            return CreatedAtAction(nameof(GetSubmission), new { id = submission.Id }, submission);
        }

        [HttpGet("{id:guid}")][RequirePermission("forms:read")]
        public async Task<IActionResult> GetSubmission(Guid id)
        {
            var submission = await _context.FormSubmissions.AsNoTracking().Include(s => s.FormTemplate).FirstOrDefaultAsync(s => s.Id == id);
            if (submission == null) return NotFound(); return Ok(submission);
        }

        [HttpGet][RequirePermission("forms:read")]
        public async Task<IActionResult> GetSubmissions(
            [FromQuery] string? templateCode, [FromQuery] SubmissionStatus? status,
            [FromQuery] DateTime? from, [FromQuery] DateTime? to,
            [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
        {
            var query = _context.FormSubmissions.AsNoTracking().Include(s => s.FormTemplate).AsQueryable();
            if (!string.IsNullOrEmpty(templateCode)) query = query.Where(s => s.FormTemplate.Code == templateCode);
            if (status.HasValue) query = query.Where(s => s.Status == status.Value);
            if (from.HasValue) query = query.Where(s => s.CreatedAt >= from.Value);
            if (to.HasValue) query = query.Where(s => s.CreatedAt <= to.Value);
            var total = await query.CountAsync();
            var submissions = await query.OrderByDescending(s => s.CreatedAt).Skip((page - 1) * pageSize).Take(pageSize)
                .Select(s => new { s.Id, s.FormTemplate.Code, s.FormTemplate.Name, s.Status, s.SubmittedBy, s.SubmittedAt, s.AssignedTo, s.TemplateVersion })
                .ToListAsync();
            return Ok(new { data = submissions, total, page, pageSize });
        }

        [HttpPatch("{id:guid}/status")][RequirePermission("forms:review")]
        public async Task<IActionResult> UpdateStatus(Guid id, [FromBody] StatusUpdateRequest request)
        {
            var submission = await _context.FormSubmissions.FindAsync(id);
            if (submission == null) return NotFound();
            submission.Status = request.Status; submission.ReviewNotes = request.Notes;
            submission.ReviewedAt = DateTime.UtcNow;
            submission.AssignedTo = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            submission.UpdatedAt = DateTime.UtcNow; await _context.SaveChangesAsync();
            _logger.LogInformation("Submission {Id} status updated to {Status}", id, request.Status);
            return Ok(submission);
        }

        [HttpGet("query")][RequirePermission("forms:read")]
        public async Task<IActionResult> QueryByField([FromQuery] string field, [FromQuery] string value)
        {
            var results = await _context.FormSubmissions.AsNoTracking().Include(s => s.FormTemplate)
                .Where(s => EF.Functions.JsonContains(s.Data, $"{{"{field}": "{value}"}}"))
                .OrderByDescending(s => s.CreatedAt).Take(100).ToListAsync();
            return Ok(results);
        }

        private List<string> ValidateAgainstSchema(Dictionary<string, object> data, FormSchema schema)
        {
            var errors = new List<string>();
            foreach (var field in schema.Fields.Where(f => f.Required))
                if (!data.ContainsKey(field.Key) || data[field.Key] == null)
                    errors.Add($"Field '{field.Name}' is required");
            foreach (var field in schema.Fields)
            {
                if (!data.ContainsKey(field.Key) || data[field.Key] == null) continue;
                var value = data[field.Key]?.ToString() ?? "";
                if (field.Validation?.MinLength.HasValue == true && value.Length < field.Validation.MinLength)
                    errors.Add($"Field '{field.Name}' must be at least {field.Validation.MinLength} characters");
                if (field.Validation?.MaxLength.HasValue == true && value.Length > field.Validation.MaxLength)
                    errors.Add($"Field '{field.Name}' must be at most {field.Validation.MaxLength} characters");
                if (field.Validation?.Pattern != null && !System.Text.RegularExpressions.Regex.IsMatch(value, field.Validation.Pattern))
                    errors.Add(field.Validation.PatternMessage ?? $"Field '{field.Name}' format is invalid");
            }
            return errors;
        }
    }

    public class StatusUpdateRequest { public SubmissionStatus Status { get; set; } public string? Notes { get; set; } }
}
