using Microsoft.AspNetCore.Mvc;
using DeltaSabaa.Infrastructure.Security;

namespace DeltaSabaa.Engine.Controllers
{
    [ApiController][Route("api/[controller]")][Authorize]
    public class DeploymentsController : ControllerBase
    {
        [HttpGet("hubs/deployments")][RequirePermission("deployments:read")]
        public async Task<IActionResult> GetActiveDeployments()
        {
            return Ok(new[] { new { id = 1, hub = "Marib", status = "Active", team = "Alpha-7", risk = "High", personnel = 12 } });
        }

        [HttpPost("hubs/deployments")][RequirePermission("deployments:modify")]
        public async Task<IActionResult> CreateDeployment([FromBody] object deployment)
        {
            return Created("/api/deployments/1", deployment);
        }
    }
}
