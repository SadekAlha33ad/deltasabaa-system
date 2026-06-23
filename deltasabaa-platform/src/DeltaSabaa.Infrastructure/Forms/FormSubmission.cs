using System;
using System.ComponentModel.DataAnnotations;

namespace DeltaSabaa.Infrastructure.Forms
{
    public class FormSubmission
    {
        public Guid Id { get; set; }
        [Required] public Guid FormTemplateId { get; set; }
        public FormTemplate FormTemplate { get; set; } = null!;
        public int TemplateVersion { get; set; }
        public Dictionary<string, object> Data { get; set; } = new();
        public SubmissionStatus Status { get; set; } = SubmissionStatus.Pending;
        public string? SubmittedBy { get; set; }
        public string? AssignedTo { get; set; }
        public string? ReviewNotes { get; set; };
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; };
        public DateTime? SubmittedAt { get; set; };
        public DateTime? ReviewedAt { get; set; };
    }

    public enum SubmissionStatus
    {
        Draft = 0, Pending = 1, UnderReview = 2, Approved = 3, Rejected = 4, Archived = 5
    }
}
