/** Skills, education and life outside tech, for /about/. See CONTENT.md. */

export const skills: { area: string; tools: string[] }[] = [
  { area: "Languages", tools: ["C++", "Python", "TypeScript", "Go", "Rust", "Swift", "SQL", "Java"] },
  {
    area: "Backend & web",
    tools: ["Django", "NestJS", "Express.js", "FastAPI", "Node.js", "React", "Next.js"],
  },
  { area: "Data & queues", tools: ["PostgreSQL", "Redis", "MongoDB", "SQLite", "Firestore", "Celery"] },
  {
    area: "Infrastructure & observability",
    tools: [
      "Docker",
      "AWS (EC2, SES)",
      "Cloudflare Workers",
      "Google Cloud Run",
      "NGINX",
      "GitHub Actions",
      "Prometheus",
      "Grafana",
      "Loki",
      "Sentry",
    ],
  },
];

export const education: { school: string; detail: string; place: string; years: string }[] = [
  {
    school: "Birla Institute of Technology and Science, Pilani",
    detail: "B.E., Computer Science Engineering",
    place: "Pilani, India",
    years: "2024 – 2028",
  },
  {
    school: "India International School in Japan",
    detail: "Class XII (CBSE)",
    place: "Tokyo, Japan",
    years: "2024",
  },
  {
    school: "National Public School",
    detail: "Class X (CBSE)",
    place: "Chennai, India",
    years: "2022",
  },
];

/** Outside tech. Only things that are true; add detail when I have it. */
export const outside: string[] = ["Running", "Gym", "Cooking", "Travel planning", "Music discovery", "Deal-hunting"];
