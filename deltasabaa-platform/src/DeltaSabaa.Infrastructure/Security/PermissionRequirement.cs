using Microsoft.AspNetCore.Authorization;

namespace DeltaSabaa.Infrastructure.Security
{
    public class PermissionRequirement : IAuthorizationRequirement
    {
        public string PermissionCode { get; }
        public string? ResourceScope { get; }
        public PermissionRequirement(string permissionCode, string? resourceScope = null)
        {
            PermissionCode = permissionCode;
            ResourceScope = resourceScope;
        }
    }
}
