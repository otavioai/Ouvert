export type GithubTarget = {
  owner: string;
  repo: string;
  branch: string;
};

async function githubFetch(path: string, token: string, init?: RequestInit) {
  const response = await fetch(`https://api.github.com${path}`, {
    ...init,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`GitHub ${response.status}: ${body.slice(0, 280)}`);
  }
  if (response.status === 204) return null;
  return response.json();
}

export function bytesToBase64(bytes: Uint8Array) {
  let binary = "";
  const chunk = 0x8000;
  for (let index = 0; index < bytes.length; index += chunk) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunk));
  }
  return btoa(binary);
}

function encodeText(text: string) {
  return btoa(unescape(encodeURIComponent(text)));
}

export async function putGithubText({
  target,
  token,
  path,
  text,
  message,
}: {
  target: GithubTarget;
  token: string;
  path: string;
  text: string;
  message: string;
}) {
  const apiPath = `/repos/${target.owner}/${target.repo}/contents/${path}`;
  let sha: string | undefined;
  try {
    const existing = await githubFetch(
      `${apiPath}?ref=${encodeURIComponent(target.branch)}`,
      token
    );
    sha = existing?.sha;
  } catch {
    sha = undefined;
  }
  await githubFetch(apiPath, token, {
    method: "PUT",
    body: JSON.stringify({
      message,
      content: encodeText(text),
      branch: target.branch,
      ...(sha ? { sha } : {}),
    }),
  });
}

export type GithubChange =
  | { path: string; text: string }
  | { path: string; base64: string };

export async function commitGithubChanges({
  target,
  token,
  message,
  changes,
}: {
  target: GithubTarget;
  token: string;
  message: string;
  changes: GithubChange[];
}) {
  if (changes.length === 0) {
    throw new Error("Nada para publicar.");
  }
  const repo = `/repos/${target.owner}/${target.repo}`;
  const refPath = `${repo}/git/ref/heads/${encodeURIComponent(target.branch)}`;
  const ref = await githubFetch(refPath, token);
  const parentSha = ref.object.sha as string;
  const parent = await githubFetch(`${repo}/git/commits/${parentSha}`, token);
  const tree = [];
  for (const change of changes) {
    const blob = await githubFetch(`${repo}/git/blobs`, token, {
      method: "POST",
      body: JSON.stringify(
        "text" in change
          ? { content: change.text, encoding: "utf-8" }
          : { content: change.base64, encoding: "base64" }
      ),
    });
    tree.push({
      path: change.path,
      mode: "100644",
      type: "blob",
      sha: blob.sha,
    });
  }
  const nextTree = await githubFetch(`${repo}/git/trees`, token, {
    method: "POST",
    body: JSON.stringify({ base_tree: parent.tree.sha, tree }),
  });
  const commit = await githubFetch(`${repo}/git/commits`, token, {
    method: "POST",
    body: JSON.stringify({
      message,
      tree: nextTree.sha,
      parents: [parentSha],
    }),
  });
  await githubFetch(refPath, token, {
    method: "PATCH",
    body: JSON.stringify({ sha: commit.sha }),
  });
  return {
    sha: commit.sha as string,
    url: `https://github.com/${target.owner}/${target.repo}/commit/${commit.sha}`,
  };
}

export async function findPagesRun({
  target,
  token,
  sha,
}: {
  target: GithubTarget;
  token: string;
  sha: string;
}) {
  const repo = `/repos/${target.owner}/${target.repo}`;
  const data = await githubFetch(
    `${repo}/actions/runs?head_sha=${encodeURIComponent(sha)}&per_page=10`,
    token
  );
  const runs = (data.workflow_runs ?? []) as {
    html_url?: string;
    status?: string;
    conclusion?: string | null;
    path?: string;
    name?: string;
  }[];
  const run =
    runs.find((item) => item.path?.endsWith("pages.yml")) ??
    runs.find((item) => item.name === "Deploy GitHub Pages") ??
    runs[0];
  if (!run?.html_url) return null;
  return {
    url: run.html_url,
    status: run.status ?? "queued",
    conclusion: run.conclusion ?? null,
  };
}

export async function putGithubFile({
  target,
  token,
  path,
  file,
  message,
}: {
  target: GithubTarget;
  token: string;
  path: string;
  file: File;
  message: string;
}) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = "";
  const chunk = 0x8000;
  for (let index = 0; index < bytes.length; index += chunk) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunk));
  }
  const apiPath = `/repos/${target.owner}/${target.repo}/contents/${path}`;
  let sha: string | undefined;
  try {
    const existing = await githubFetch(
      `${apiPath}?ref=${encodeURIComponent(target.branch)}`,
      token
    );
    sha = existing?.sha;
  } catch {
    sha = undefined;
  }
  await githubFetch(apiPath, token, {
    method: "PUT",
    body: JSON.stringify({
      message,
      content: btoa(binary),
      branch: target.branch,
      ...(sha ? { sha } : {}),
    }),
  });
}
