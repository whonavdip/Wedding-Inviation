export const GITHUB_SOURCE = {
  owner: 'whonavdip',
  repo: 'Wedding-Inviation',
  branch: 'main',
  dataPath: 'public/reception-data.json',
  imagesDir: 'public/images',
} as const;

export function getGitHubContentsApiUrl(path: string): string {
  return `https://api.github.com/repos/${GITHUB_SOURCE.owner}/${GITHUB_SOURCE.repo}/contents/${path}?ref=${encodeURIComponent(
    GITHUB_SOURCE.branch,
  )}`;
}

export function getGitHubRawUrl(path: string): string {
  return `https://raw.githubusercontent.com/${GITHUB_SOURCE.owner}/${GITHUB_SOURCE.repo}/${GITHUB_SOURCE.branch}/${path}`;
}
