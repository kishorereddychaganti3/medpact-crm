import { getPublicVacancies } from "../lib/seo/getPublicVacancies";
import { INDIA_STATES, INDIA_CITIES, HOSPITAL_RECRUITMENT_SERVICES } from "../lib/seo/locations";
import { toSeoSlug } from "../lib/seo/slug";

const BASE_URL = "https://www.medpact.in";

export default async function sitemap() {
  const now = new Date();
  const staticPaths = [
    "/",
    "/vacancies",
    "/register",
    "/doctor-jobs",
    "/hospital-recruitment",
    "/contact",
  ];

  const staticEntries = staticPaths.map((path) => ({
    url: `${BASE_URL}${path}`,
    lastModified: now,
    changeFrequency: path === "/" ? "weekly" : "daily",
    priority: path === "/" ? 1 : 0.8,
  }));

  const hospitalPaths = [
    ...INDIA_STATES.map(([slug]) => `/hospital-recruitment/${slug}`),
    ...INDIA_CITIES.map(([slug]) => `/hospital-recruitment/${slug}`),
    ...HOSPITAL_RECRUITMENT_SERVICES.map((item) => `/hospital-recruitment/${item.slug}`),
  ];

  const hospitalEntries = [...new Set(hospitalPaths)].map((path) => ({
    url: `${BASE_URL}${path}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.65,
  }));

  let doctorPaths = [];
  try {
    const result = await getPublicVacancies();
    const vacancies = result.error ? [] : result.vacancies || [];
    const paths = new Set();

    for (const vacancy of vacancies) {
      const city = toSeoSlug(vacancy.city);
      const state = toSeoSlug(vacancy.state);
      const specialty = toSeoSlug(vacancy.specialty);

      if (city) paths.add(`/doctor-jobs/${city}`);
      if (state) paths.add(`/doctor-jobs/${state}`);
      if (city && specialty) paths.add(`/doctor-jobs/${city}/${specialty}`);
    }

    doctorPaths = [...paths];
  } catch (error) {
    console.error("Unable to build doctor SEO sitemap entries:", error.message);
  }

  const doctorEntries = doctorPaths.map((path) => ({
    url: `${BASE_URL}${path}`,
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.75,
  }));

  return [...staticEntries, ...hospitalEntries, ...doctorEntries];
}
