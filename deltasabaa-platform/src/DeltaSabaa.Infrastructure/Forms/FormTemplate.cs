using System;
using System.ComponentModel.DataAnnotations;

namespace DeltaSabaa.Infrastructure.Forms
{
    public class FormTemplate
    {
        public Guid Id { get; set; }
        [Required][MaxLength(100)] public string Code { get; set; } = string.Empty;
        [Required][MaxLength(200)] public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
        public FormSchema Schema { get; set; } = new();
        public UiConfig UiConfig { get; set; } = new();
        public string RequiredPermission { get; set; } = string.Empty;
        public string? SubmitPermission { get; set; };
        public bool IsActive { get; set; } = true;
        public int Version { get; set; } = 1;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; };
        public string? CreatedBy { get; set; }
    }

    public class FormSchema { public List<FormField> Fields { get; set; } = new(); }

    public class FormField
    {
        public string Id { get; set; } = Guid.NewGuid().ToString("N")[..8];
        public string Name { get; set; } = string.Empty;
        public string Key { get; set; } = string.Empty;
        public string Type { get; set; } = "text";
        public bool Required { get; set; } = false;
        public string? Placeholder { get; set; }
        public string? DefaultValue { get; set; }
        public List<FieldOption>? Options { get; set; }
        public FieldValidation? Validation { get; set; }
        public FieldVisibility? Visibility { get; set; }
        public string? HelpText { get; set; };
        public int Order { get; set; } = 0;
        public string? Section { get; set; }
    }

    public class FieldOption
    {
        public string Label { get; set; } = string.Empty;
        public string Value { get; set; } = string.Empty;
        public string? Color { get; set; }
    }

    public class FieldValidation
    {
        public int? MinLength { get; set; }
        public int? MaxLength { get; set; }
        public double? MinValue { get; set; }
        public double? MaxValue { get; set; }
        public string? Pattern { get; set; }
        public string? PatternMessage { get; set; }
    }

    public class FieldVisibility
    {
        public string DependsOn { get; set; } = string.Empty;
        public string Operator { get; set; } = "equals";
        public object Value { get; set; } = string.Empty;
    }

    public class UiConfig
    {
        public string Layout { get; set; } = "vertical";
        public int? Columns { get; set; }
        public string? Theme { get; set; } = "tactical";
        public bool ShowProgressBar { get; set; } = false;
        public List<string>? Sections { get; set; }
        public Dictionary<string, SectionConfig>? SectionConfig { get; set; }
    }

    public class SectionConfig
    {
        public string? Title { get; set; }
        public string? Description { get; set; }
        public string? Icon { get; set; }
        public bool Collapsed { get; set; } = false;
    }
}
