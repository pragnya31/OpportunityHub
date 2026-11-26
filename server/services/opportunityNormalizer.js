
const crypto = require("crypto");

function safeDate(value) {
  if (!value) return null;

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function cleanText(value) {
  if (value === null || value === undefined) return "";

  if (typeof value === "number") return String(value);
  if (typeof value !== "string") return "";

  return value
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function getText(value) {
  if (typeof value === "string" || typeof value === "number") {
    return cleanText(value);
  }

  if (Array.isArray(value)) {
    return value.map(getText).filter(Boolean).join(", ");
  }

  if (value && typeof value === "object") {
    return cleanText(
      value.name ||
      value.value ||
      value.text ||
      value.addressLocality ||
      ""
    );
  }

  return "";
}

function getLocationFromObject(location) {
  if (!location || typeof location !== "object") {
    return getText(location);
  }

  const address = location.address || location;

  if (typeof address === "string") {
    return cleanText(address);
  }

  const parts = [
    address.addressLocality,
    address.addressRegion,
    address.addressCountry,
    address.postalCode
  ]
    .map(getText)
    .filter(Boolean);

  if (parts.length) {
    return [...new Set(parts)].join(", ");
  }

  return getText(location.name);
}

function getLocation(job) {
  // InternScan India feed
  const internScanLocation =
    getText(job.city_tag) ||
    getText(job.locations);

  if (internScanLocation) return internScanLocation;

  // Lever API
  const leverLocation = getText(job.categories?.location);

  if (leverLocation) return leverLocation;

  // Other supported source formats
  const locationData =
    job.jobLocation ||
    job.location ||
    job.address ||
    job.city ||
    "";

  if (typeof locationData === "string") {
    return cleanText(locationData) || "Not specified";
  }

  if (Array.isArray(locationData)) {
    return locationData
      .map(getLocationFromObject)
      .filter(Boolean)
      .join("; ") || "Not specified";
  }

  return getLocationFromObject(locationData) || "Not specified";
}

function normalizeUrl(value) {
  if (!value) return "";

  let urlString = "";

  if (typeof value === "string") {
    urlString = value;
  } else if (typeof value === "object") {
    urlString = value.url || value.href || "";
  }

  urlString = cleanText(urlString);

  if (!urlString) return "";

  try {
    const url = new URL(urlString);

    if (!["http:", "https:"].includes(url.protocol)) {
      return "";
    }

    return url.href;
  } catch {
    return "";
  }
}

function createSourceKey(sourceId, uniqueValue) {
  return crypto
    .createHash("sha256")
    .update(`${sourceId}:${uniqueValue}`)
    .digest("hex");
}

function normalizeSkills(value) {
  let skills = [];

  if (Array.isArray(value)) {
    skills = value.map(getText);
  } else if (typeof value === "string") {
    skills = value.split(/[,;|]/).map(cleanText);
  }

  const seen = new Set();

  return skills
    .filter(Boolean)
    .filter(skill => {
      const key = skill.toLowerCase();

      if (seen.has(key)) return false;

      seen.add(key);
      return true;
    });
}

function normalizeJob(job, source) {
  if (!job || typeof job !== "object") return null;
  if (!source || !source.id) return null;

  const title = getText(
    job.title ||
    job.jobTitle ||
    job.position ||
    job.role ||
    job.text
  );

  if (!title) return null;

  const company =
    getText(
      job.hiringOrganization?.name ||
      job.company ||
      job.companyName ||
      job.organization
    ) ||
    source.company ||
    "Not specified";

  const description = getText(
    job.descriptionPlain ||
    job.description ||
    job.contentSnippet ||
    job.summary ||
    job.content ||
    job.details
  );

  const feedJobType = getText(
    job["x-job-type"] ||
    job.categories?.commitment ||
    job.jobType ||
    job.employmentType ||
    job.type
  ).toLowerCase();

  const internshipPattern =
    /\b(intern(ship)?|interns|interning)\b/i;

  if (source.internshipOnly === true) {
    if (feedJobType) {
      if (!internshipPattern.test(feedJobType)) return null;
    } else {
      const internshipText = `${title} ${description}`;

      if (!internshipPattern.test(internshipText)) return null;
    }
  } else if (!internshipPattern.test(`${title} ${description}`)) {
    return null;
  }

  // Application URL: prefer the direct application link.
  const rawApplicationUrl =
    job["x-apply-url"] ||
    job.applyUrl ||
    job.applicationUrl ||
    job.url ||
    job.link ||
    job.hostedUrl ||
    job.jobUrl ||
    job.mainEntityOfPage ||
    "";

  const applicationUrl = normalizeUrl(rawApplicationUrl);

  if (!applicationUrl) return null;

  // Public job posting URL: prefer the employer's hosted job page.
  const rawSourceUrl =
    job.hostedUrl ||
    job.mainEntityOfPage ||
    job.jobUrl ||
    job.url ||
    job.link ||
    applicationUrl;

  const sourceUrl =
    normalizeUrl(rawSourceUrl) || applicationUrl;

  const externalId = getText(
    job.identifier?.value ||
    job.identifier ||
    job.id ||
    job.jobId ||
    job.referenceId ||
    ""
  );

  const uniqueValue =
    externalId ||
    applicationUrl ||
    `${company}:${title}`;

  const sourceKey = createSourceKey(source.id, uniqueValue);

  const location = getLocation(job);

  const workModeText = [
    getText(job.workMode),
    getText(job.workArrangement),
    getText(job.jobLocationType),
    getText(job.locationType),
    getText(job["x-work-arrangement"]),
    getText(job.workplaceType),
    location
  ]
    .join(" ")
    .toLowerCase();

  let workMode = "Not specified";

  if (/remote|telecommute|work from home|wfh/.test(workModeText)) {
    workMode = "Remote";
  } else if (/hybrid/.test(workModeText)) {
    workMode = "Hybrid";
  } else if (/on.?site|onsite|office|in.?person/.test(workModeText)) {
    workMode = "On-site";
  }

  const skills = normalizeSkills([
    ...(Array.isArray(job["x-skills-required"])
      ? job["x-skills-required"]
      : []),
    ...(Array.isArray(job["x-skills-preferred"])
      ? job["x-skills-preferred"]
      : []),
    ...(Array.isArray(job.skills)
      ? job.skills
      : typeof job.skills === "string"
        ? job.skills.split(/[,;|]/)
        : []),
    ...(Array.isArray(job.qualifications)
      ? job.qualifications
      : [])
  ]);

  const category = getText(
    job.category ||
    job.occupationalCategory ||
    job.department ||
    job.jobCategory ||
    job.industry ||
    job.categories?.team
  ) || "Other";

  const stipend = getText(
    job["x-salary-range"] ||
    job.stipend ||
    job.salary ||
    job.compensation ||
    job.pay
  ) || "Not specified";

  const deadline = safeDate(
    job.validThrough ||
    job.deadline ||
    job.applicationDeadline ||
    job.closingDate
  );

  const openingDate = safeDate(
    job.datePosted ||
    job.publishedAt ||
    job.pubDate ||
    job.postedDate ||
    job.createdAt ||
    job.posted
  );

  const applicationStart = safeDate(
    job.applicationStart ||
    job.applicationStartDate ||
    job.applicationOpenDate
  );

  return {
    title,
    company,
    description,
    category,
    location,
    workMode,
    type: "Internship",
    skills,
    stipend,
    deadline,
    applicationUrl,
    sourceUrl,
    attributionUrl: source.attributionUrl || "",
    openingDate,
    applicationStart,
    sourceName: source.company || "Unknown Source",
    sourceType: source.sourceType || "Website",
    externalId: externalId || null,
    sourceKey,
    lastCheckedAt: new Date(),
    status: "Active"
  };
}

module.exports = { normalizeJob };
