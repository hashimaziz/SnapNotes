using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using System;

namespace SnapNotes_the_Project.Models
{
    public class Note
    {
        [BsonId] // Primary key
        [BsonRepresentation(BsonType.ObjectId)]
        public string NoteId { get; set; } = string.Empty;

        [BsonElement("userId")]
        public string UserId { get; set; } = string.Empty;

        [BsonElement("classId")]
        public string ClassId { get; set; } = string.Empty;

        [BsonElement("className")]
        public string ClassName { get; set; } = string.Empty;

        [BsonElement("uploadDate")]
        public DateTime UploadDate { get; set; } = DateTime.UtcNow;

        [BsonElement("noteContent")]
        public string NoteContent { get; set; } = string.Empty;

        [BsonElement("filePath")]
        public string FilePath { get; set; } = string.Empty;
    }
}