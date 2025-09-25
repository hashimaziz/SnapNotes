using Microsoft.AspNetCore.Mvc;
using SnapNotes_the_Project.Models;
using System.Collections.Generic;
using System.Linq;
using System.Diagnostics;

namespace SnapNotes_the_Project.Controllers
{
    public class HomeController : Controller
    {
        private readonly ILogger<HomeController> _logger;

        // Example data for demo
        private readonly List<SearchResult> _allContents = new()
        {
            new SearchResult { Title="Cell Division Notes", ClassName="Biology", Snippet="Mitosis and meiosis...", ContentType="Note" },
            new SearchResult { Title="Newton Laws Summary", ClassName="Physics", Snippet="First law of motion...", ContentType="Summary" },
            new SearchResult { Title="World War II Timeline", ClassName="History", Snippet="1939-1945 events...", ContentType="Note" },
            // Add more sample contents here or load from database
        };

        public HomeController(ILogger<HomeController> logger)
        {
            _logger = logger;
        }

        public IActionResult Index()
        {
            return View();
        }

        public IActionResult Privacy()
        {
            return View();
        }

        [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
        public IActionResult Error()
        {
            return View(new ErrorViewModel { RequestId = Activity.Current?.Id ?? HttpContext.TraceIdentifier });
        }

        // Search action
        [HttpGet]
        public IActionResult Search(string query)
        {
            if (string.IsNullOrWhiteSpace(query))
            {
                return View(new List<SearchResult>());
            }

            // Optional synonym mapping
            var synonyms = new Dictionary<string, List<string>>
            {
                { "car", new List<string>{ "automobile", "vehicle" } },
                { "bike", new List<string>{ "bicycle", "cycle" } }
                // add more synonyms as needed
            };

            var searchTerms = new List<string> { query.ToLower() };
            if (synonyms.ContainsKey(query.ToLower()))
            {
                searchTerms.AddRange(synonyms[query.ToLower()]);
            }

            var results = _allContents.Where(c =>
                searchTerms.Any(term =>
                    (c.Title?.ToLower().Contains(term) ?? false) ||
                    (c.Snippet?.ToLower().Contains(term) ?? false)
                )).ToList();

            return View(results);
        }
    }
}
