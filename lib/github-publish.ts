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
