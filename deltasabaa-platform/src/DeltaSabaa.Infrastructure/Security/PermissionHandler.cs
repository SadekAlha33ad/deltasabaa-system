using System;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Logging;

namespace DeltaSabaa.Infrastructure.Security
{
    public class PermissionHandler : AuthorizationHandler<PermissionRequirement>
    {
        private readonly IDbContextFactory<ApplicationDbContext> _contextFactory;
        private readonly IMemoryCache _cache;
        private readonly ILogger<PermissionHandler> _logger;
        private readonly TimeSpan _cacheTtl = TimeSpan.FromSeconds(30);

        public PermissionHandler(
            IDbContextFactory<ApplicationDbContext> contextFactory,
            IMemoryCache cache,
            ILogger<PermissionHandler> logger)
        {
            _contextFactory = contextFactory;
            _cache = cache;
            _logger = logger;
        }

        protected override async Task HandleRequirementAsync(
            AuthorizationHandlerContext context,
            PermissionRequirement requirement)
        {
            var userId = context.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var roleClaim = context.User.FindFirst(ClaimTypes.Role)?.Value;

            if (string.IsNullOrEmpty(userId) || string.IsNullOrEmpty(roleClaim))
            {
                _logger.LogWarning("Auth failed: Missing claims");
                context.Fail();
                return;
            }

            var cacheKey = $"perm:{userId}:{requirement.PermissionCode}:{requirement.ResourceScope ?? "global"}";

            if (!_cache.TryGetValue(cacheKey, out bool hasPermission))
            {
                using var dbContext = _contextFactory.CreateDbContext();
                hasPermission = await dbContext.Set<RolePermissionBridge>()
                    .AsNoTracking()
                    .Include(rp => rp.Role)
                    .Include(rp => rp.Permission)
                    .AnyAsync(rp =>
                        rp.Role.Name == roleClaim &&
                        rp.Role.IsActive == true &&
                        rp.Permission.Code == requirement.PermissionCode &&
                        rp.Permission.IsActive == true &&
                        (requirement.ResourceScope == null || rp.ResourceScope == null || rp.ResourceScope == requirement.ResourceScope));

                _cache.Set(cacheKey, hasPermission, _cacheTtl);
            }

            _logger.LogInformation(
                "Permission check: User={UserId}, Role={Role}, Permission={Permission}, Scope={Scope}, Result={Result}",
                userId, roleClaim, requirement.PermissionCode, requirement.ResourceScope ?? "global", hasPermission);

            if (hasPermission)
                context.Succeed(requirement);
            else
            {
                _logger.LogWarning("ACCESS DENIED: User={UserId}, Permission={Permission}", userId, requirement.PermissionCode);
                context.Fail();
            }
        }
    }

    public class RolePermissionBridge
    {
        public Guid Id { get; set; }
        public Guid RoleId { get; set; }
        public RoleEntity Role { get; set; } = null!;
        public Guid PermissionId { get; set; }
        public PermissionEntity Permission { get; set; } = null!;
        public string? ResourceScope { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }

    public class RoleEntity
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public bool IsActive { get; set; } = true;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }

    public class PermissionEntity
    {
        public Guid Id { get; set; }
        public string Code { get; set; } = string.Empty;
        public string? Description { get; set; }
        public bool IsActive { get; set; } = true;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
