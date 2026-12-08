import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const s3 = new S3Client();

const API_VERSION = "7.1";
const WINDOW_DAYS = 365;
const PAGE_SIZE = 100;

function response(statusCode, body) {
  return { statusCode, body: JSON.stringify(body) };
}

function authHeader(pat) {
  return `Basic ${Buffer.from(`:${pat}`).toString("base64")}`;
}

async function getJson(url, pat) {
  const res = await fetch(url, {
    headers: { Authorization: authHeader(pat) },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`${res.status} ${url}: ${text.slice(0, 200)}`);
  }
  return res.json();
}

async function listRepos(org, pat) {
  const repos = [];
  let continuationToken = null;

  while (true) {
    const tokenParam = continuationToken
      ? `&continuationToken=${encodeURIComponent(continuationToken)}`
      : "";
    const url = `https://dev.azure.com/${org}/_apis/git/repositories?api-version=${API_VERSION}${tokenParam}`;
    const res = await fetch(url, {
      headers: { Authorization: authHeader(pat) },
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`${res.status} ${url}: ${text.slice(0, 200)}`);
    }

    const data = await res.json();
    for (const repo of data.value ?? []) {
      if (!repo.isDisabled) repos.push(repo);
    }

    continuationToken = res.headers.get("x-ms-continuationtoken");
    if (!continuationToken) break;
  }

  return repos;
}

async function listCommits(org, repo, author, startIso, pat) {
  const commits = [];
  let skip = 0;

  while (true) {
    const url = `https://dev.azure.com/${org}/${encodeURIComponent(repo.project.name)}/_apis/git/repositories/${repo.id}/commits?searchCriteria.author=${encodeURIComponent(author)}&searchCriteria.fromDate=${encodeURIComponent(startIso)}&$top=${PAGE_SIZE}&$skip=${skip}&api-version=${API_VERSION}`;
    const data = await getJson(url, pat);
    const batch = data.value ?? [];
    commits.push(...batch);

    if (batch.length < PAGE_SIZE) break;
    skip += PAGE_SIZE;
  }

  return commits;
}

function buildWeeks(byDate, startDate) {
  const weeks = [];
  const cursor = new Date(`${startDate}T00:00:00Z`);
  cursor.setUTCDate(cursor.getUTCDate() - cursor.getUTCDay());

  const last = new Date();
  last.setUTCHours(0, 0, 0, 0);
  const lastSunday = new Date(last);
  lastSunday.setUTCDate(lastSunday.getUTCDate() - lastSunday.getUTCDay());

  while (cursor <= lastSunday) {
    const contributionDays = [];
    for (let i = 0; i < 7; i++) {
      const date = cursor.toISOString().slice(0, 10);
      contributionDays.push({
        date,
        contributionCount: byDate[date] || 0,
      });
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
    weeks.push({ contributionDays });
  }

  return weeks;
}

export const handler = async () => {
  try {
    const bucket = process.env.S3_BUCKET_NAME;

    let instances = [];
    try {
      instances = JSON.parse(process.env.AZURE_INSTANCES || "[]");
    } catch (error) {
      console.error("Invalid AZURE_INSTANCES JSON:", error);
    }

    const startDate = new Date(Date.now() - WINDOW_DAYS * 86400000)
      .toISOString()
      .slice(0, 10);
    const startIso = `${startDate}T00:00:00Z`;

    const byDate = {};
    let commits = 0;

    for (const instance of instances) {
      const { name, org, authorEmail, token } = instance;

      try {
        const repos = await listRepos(org, token);

        for (const repo of repos) {
          try {
            const repoCommits = await listCommits(org, repo, authorEmail, startIso, token);
            for (const commit of repoCommits) {
              const date = (commit.author?.date ?? commit.committer?.date ?? "").slice(0, 10);
              if (!date || date < startDate) continue;
              byDate[date] = (byDate[date] || 0) + 1;
              commits += 1;
            }
          } catch (error) {
            console.error(`[${name}:${repo.name}] failed: ${error.message}`);
          }
        }

        console.log(`[${name}] ${repos.length} repos scanned`);
      } catch (error) {
        console.error(`[${name}] failed: ${error.message}`);
      }
    }

    const contributions = Object.values(byDate).reduce((sum, count) => sum + count, 0);
    const weeks = buildWeeks(byDate, startDate);

    const payload = { contributions, commits, weeks };

    if (instances.length > 0) {
      await s3.send(new PutObjectCommand({
        Bucket: bucket,
        Key: "stats/azure.json",
        Body: JSON.stringify(payload),
        ContentType: "application/json",
        CacheControl: "max-age=1800",
      }));
    }

    console.log(`[azure] ${instances.length} instances, ${commits} commits, ${Object.keys(byDate).length} active days`);

    return response(200, { ok: true });
  } catch (error) {
    console.error("Azure DevOps Lambda error:", error);
    return response(500, { error: "Internal server error" });
  }
};
