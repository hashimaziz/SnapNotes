using Microsoft.AspNetCore.Mvc;
using SnapNotes_the_Project.Models;
using SnapNotes_the_Project.Services;
using System.Threading.Tasks;
using System.Text.Json;

namespace SnapNotes_the_Project.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class NotesController : ControllerBase
    {
        private readonly NoteService _noteService;

        public NotesController(NoteService noteService)
        {
            _noteService = noteService;
        }

        [HttpGet]
        public async Task<IActionResult> GetNotes()
        {
            var notes = await _noteService.GetNotesAsync();
            return Ok(notes);
        }

        [HttpPost]
        public async Task<IActionResult> AddNote([FromBody] Note note)
        {
            await _noteService.AddNoteAsync(note);
            return Ok(note);
        }

        [HttpPost("upload")]
        public async Task<IActionResult> UploadNote(IFormFile file, [FromForm] string note)
        {
            if (file == null || file.Length == 0)
            {
                return BadRequest("No file uploaded");
            }

            try
            {
                // Parse the note JSON
                var noteObj = JsonSerializer.Deserialize<Note>(note);
                
                // Generate unique filename
                var fileName = $"{Guid.NewGuid()}_{file.FileName}";
                var uploadsPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");
                
                // Create uploads directory if it doesn't exist
                if (!Directory.Exists(uploadsPath))
                {
                    Directory.CreateDirectory(uploadsPath);
                }
                
                var filePath = Path.Combine(uploadsPath, fileName);
                
                // Save file
                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await file.CopyToAsync(stream);
                }
                
                // Update note with file path and timestamp
                if (noteObj != null)
                {
                    noteObj.FilePath = fileName;
                    noteObj.UploadDate = DateTime.UtcNow;
                }
                
                // Save note to database
                if (noteObj != null)
                {
                    await _noteService.AddNoteAsync(noteObj);
                    
                    return Ok(new { 
                        message = "File uploaded successfully", 
                        noteId = noteObj.NoteId,
                        fileName = fileName
                    });
                }
                else
                {
                    return BadRequest("Invalid note data");
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Error uploading file: {ex.Message}");
            }
        }

        [HttpGet("by-class/{classId}")]
        public async Task<IActionResult> GetNotesByClass(string classId, [FromQuery] bool newestFirst = true)
        {
            var notes = await _noteService.GetNotesByClassAsync(classId, newestFirst);
            return Ok(notes);
        }

    }
}