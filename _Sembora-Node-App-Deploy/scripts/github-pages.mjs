import { spawnSync } from "node:child_process";

// Reuse the user's Git Credential Manager login in memory; never write or print it.
const credential = spawnSync("git", ["credential", "fill"], {
  input: "protocol=https\nhost=github.com\n\n",
  encoding: "utf8",
  env: { ...process.env, GCM_INTERACTIVE: "never", GIT_TERMINAL_PROMPT: "0" },
});
if (credential.status !== 0)
  throw new Error(
    "GitHub authentication is unavailable. Sign in with Git Credential Manager.",
  );
const fields = Object.fromEntries(
  credential.stdout
    .trim()
    .split("\n")
    .map((line) => {
      const split = line.indexOf("=");
      return [line.slice(0, split), line.slice(split + 1)];
    }),
);
const repo = "/repos/srirudratripsworkplace-glitch/Varnihka";
async function api(path, method = "GET", body) {
  const response = await fetch("https://api.github.com" + repo + path, {
    method,
    headers: {
      Authorization: "Bearer " + fields.password,
      Accept: "application/vnd.github+json",
      "User-Agent": "Varnikha-Properties-deployment",
      "X-GitHub-Api-Version": "2026-03-10",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (response.status === 204) return { status: 204 };
  const data = await response.json();
  return { status: response.status, data };
}
const action = process.argv[2] || "status";
if (action === "status") {
  const info = await api("");
  const pages = await api("/pages");
  console.log(
    JSON.stringify({
      repoStatus: info.status,
      private: info.data?.private,
      permissions: info.data?.permissions,
      pagesStatus: pages.status,
      pages: pages.data?.html_url,
      buildType: pages.data?.build_type,
      message: pages.data?.message,
    }),
  );
} else if (action === "enable") {
  const current = await api("/pages");
  const result =
    current.status === 404
      ? await api("/pages", "POST", { build_type: "workflow" })
      : current;
  if (result.status < 300 && result.data?.build_type !== "workflow") {
    const changed = await api("/pages", "PUT", { build_type: "workflow" });
    if (changed.status >= 300)
      throw new Error(changed.data?.message || "Cannot configure GitHub Pages");
  }
  console.log(
    JSON.stringify({
      status: result.status,
      url: result.data?.html_url,
      buildType: result.data?.build_type,
      message: result.data?.message,
    }),
  );
  if (result.status >= 300) process.exitCode = 1;
} else if (action === "runs") {
  const result = await api("/actions/workflows/deploy.yml/runs?per_page=2");
  const runs = result.data?.workflow_runs || [];
  console.log(
    JSON.stringify({
      status: result.status,
      message: result.data?.message,
      runs: runs.map((r) => ({
        id: r.id,
        status: r.status,
        conclusion: r.conclusion,
        url: r.html_url,
        commit: r.head_sha,
      })),
    }),
  );
  for (const run of runs.slice(0, 1)) {
    const jobs = await api(`/actions/runs/${run.id}/jobs`);
    console.log(
      JSON.stringify({
        jobs: jobs.data?.jobs?.map((j) => ({
          id: j.id,
          name: j.name,
          status: j.status,
          conclusion: j.conclusion,
          steps: j.steps
            ?.filter((s) => s.conclusion === "failure")
            .map((s) => s.name),
        })),
      }),
    );
  }
} else if (action === "retry") {
  const result = await api(
    `/actions/runs/${Number(process.argv[3])}/rerun`,
    "POST",
  );
  console.log(
    JSON.stringify({ status: result.status, message: result.data?.message }),
  );
} else if (action === "log") {
  const response = await fetch(
    `https://api.github.com${repo}/actions/jobs/${Number(process.argv[3])}/logs`,
    {
      headers: {
        Authorization: "Bearer " + fields.password,
        "User-Agent": "Varnikha-Properties-deployment",
        "X-GitHub-Api-Version": "2026-03-10",
      },
    },
  );
  const lines = (await response.text()).split("\n");
  console.log(
    lines
      .filter(
        (line, i) =>
          /error|failed|ERR!|ENOENT|EUSAGE/i.test(line) ||
          i > lines.length - 12,
      )
      .join("\n"),
  );
} else throw new Error("Use status, enable, runs, retry, or log.");
