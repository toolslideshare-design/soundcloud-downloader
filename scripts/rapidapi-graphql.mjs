const key = process.env.RAPIDAPI_KEY?.trim();
if (!key) {
  console.error("Set RAPIDAPI_KEY in the environment before running this script.");
  process.exit(1);
}

const query = `
query ApiBySlug($slug: String!, $owner: String!) {
  apiBySlug(slug: $slug, owner: $owner) {
    name
    baseUrl
    endpoints {
      name
      method
      route
      description
    }
  }
}`;

const response = await fetch("https://rapidapi.com/graphql", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  body: JSON.stringify({
    query,
    variables: {
      slug: "soundcloud-scraper-and-downloader-api",
      owner: "salmanakbar264",
    },
  }),
});

const text = await response.text();
console.log("status", response.status);
console.log(text.slice(0, 5000));
