using MongoDB.Driver;
using SnapNotes_the_Project.Models;
using Microsoft.Extensions.Configuration;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace SnapNotes_the_Project.Services
{
    public class NoteService
    {
        private readonly IMongoCollection<Note> _notes;

        public NoteService(IConfiguration config)
        {
            var client = new MongoClient(config["MongoDB:ConnectionString"]);
            var database = client.GetDatabase(config["MongoDB:DatabaseName"]);
            _notes = database.GetCollection<Note>(config["MongoDB:NotesCollection"]);

            // Create indexes
            var indexKeys = Builders<Note>.IndexKeys
                .Ascending(n => n.ClassId)
                .Ascending(n => n.UploadDate);

            _notes.Indexes.CreateOne(new CreateIndexModel<Note>(indexKeys));
        }

        public async Task<List<Note>> GetNotesAsync() =>
            await _notes.Find(_ => true).ToListAsync();

        public async Task AddNoteAsync(Note note) =>
            await _notes.InsertOneAsync(note);

        public async Task<List<Note>> GetNotesByClassAsync(string classId, bool newestFirst = true)
        {
            var filter = Builders<Note>.Filter.Eq(n => n.ClassId, classId);

            var sort = newestFirst
                ? Builders<Note>.Sort.Descending(n => n.UploadDate)   // newest first
                : Builders<Note>.Sort.Ascending(n => n.UploadDate);   // oldest first

            return await _notes.Find(filter)
                               .Sort(sort)
                               .ToListAsync();
        }

    }
}