export type GithubTarget = {
  owner: string;
  repo: string;
  branch: string;
};

function githubHeaders(token: string) {
  return {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${token.trim()}`,
    "X-GitHub-Api-Version": "2022-11-28",
    "Content-Type": "application/json",
  };
}

async function githubRequest(path: string, token: string, init?: RequestInit) {
  return fetch(`https://api.github.com${path}`, {
    ...init,
    headers: {
      ...githubHeaders(token),
      ...(init?.headers || {}),
    },
  });
}

function accessMessage(target: GithubTarget) {
  return [
    "O token provavelmente não tem acesso a otavioai/Ouvert.",
    "No token fino: Resource owner otavioai, Only select repositories → Ouvert, Contents: Read and write.",
    `O painel está apontando para ${target.owner}/${target.repo}, branch ${target.branch}.`,
  ].join(" ");
}

export async function ensureRepoAccess(target: GithubTarget, token: string) {
  const response = await githubRequest(`/repos/${target.owner}/${target.repo}`, token);
  if (response.status === 404 || response.status === 403) {
    throw new Error(accessMessage(target));
  }
  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      `GitHub ${response.status} ao abrir ${target.owner}/${target.repo} (branch ${target.branch}): ${body.slice(0, 180)}`
    );
  }
}

async function githubFetch(path: string, token: string, init?: RequestInit) {
  const response = await githubRequest(path, token, init);
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`GitHub ${response.status}: ${body.slice(0, 280)}`);
  }
  if (response.status === 204) return null;
  return response.json();
}

async function existingContentSha(apiPath: string, token: string) {
  const response = await githubRequest(apiPath, token);
  if (response.status === 404) return undefined;
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`GitHub ${response.status}: ${body.slice(0, 280)}`);
  }
  const existing = await response.json();
  return existing?.sha as string | undefined;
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
  await ensureRepoAccess(target, token);
  const apiPath = `/repos/${target.owner}/${target.repo}/contents/${path}`;
  const sha = await existingContentSha(
    `${apiPath}?ref=${encodeURIComponent(target.branch)}`,
    token
  );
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
  await ensureRepoAccess(target, token);
  const repo = `/repos/${target.owner}/${target.repo}`;
  const branch = encodeURIComponent(target.branch);
  // GET uses /git/ref. PATCH uses /git/refs — the singular path 404s on update.
  let ref: { object: { sha: string } };
  try {
    ref = await githubFetch(`${repo}/git/ref/heads/${branch}`, token);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.startsWith("GitHub 404")) {
      throw new Error(
        `A branch «${target.branch}» não existe em ${target.owner}/${target.repo}. O painel está apontando para ${target.owner}/${target.repo}, branch ${target.branch}.`
      );
    }
    throw error;
  }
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
  await githubFetch(`${repo}/git/refs/heads/${branch}`, token, {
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
  await ensureRepoAccess(target, token);
  const apiPath = `/repos/${target.owner}/${target.repo}/contents/${path}`;
  const sha = await existingContentSha(
    `${apiPath}?ref=${encodeURIComponent(target.branch)}`,
    token
  );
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
