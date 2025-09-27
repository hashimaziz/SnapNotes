using Microsoft.AspNetCore.Mvc;
using SnapNotes_the_Project.Models;
using SnapNotes_the_Project.Services;
using System.Threading.Tasks;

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

        [HttpGet("by-class/{classId}")]
        public async Task<IActionResult> GetNotesByClass(string classId, [FromQuery] bool newestFirst = true)
        {
            var notes = await _noteService.GetNotesByClassAsync(classId, newestFirst);
            return Ok(notes);
        }

    }
}