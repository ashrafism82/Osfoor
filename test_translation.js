// Quick test to verify LiveArabia Protocol translation
const testArticle = {
  title: "U.S. Economy Shows Strong Growth",
  content: "The American economy displayed robust performance this quarter...",
  source: "New York Times",
  url: "https://example.com/test",
  publishedAt: new Date(),
  subcategoryId: 994
};

// Test translation
fetch('http://localhost:5000/api/feeds/test-translation', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(testArticle)
})
.then(r => r.json())
.then(console.log)
.catch(console.error);