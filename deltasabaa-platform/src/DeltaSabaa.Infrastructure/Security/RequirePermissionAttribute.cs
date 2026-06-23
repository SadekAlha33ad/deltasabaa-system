using Microsoft.AspNetCore.Authorization;

namespace DeltaSabaa.Infrastructure.Security
{
    public class RequirePermissionAttribute : AuthorizeAttribute
    {
        public RequirePermissionAttribute(string permissionCode, string? resourceScope = null)
        {
            Policy = $"{permissionCode}{(resourceScope != null ? $":{resourceScope}" : "")}";
        }
    }
}
