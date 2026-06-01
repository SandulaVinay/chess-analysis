const appJson = require('./app.json');

function getGitHubPagesBaseUrl() {
  const repository = process.env.GITHUB_REPOSITORY?.split('/')[1];

  if (!repository || repository.endsWith('.github.io')) {
    return undefined;
  }

  return `/${repository}`;
}

module.exports = () => {
  const baseUrl = getGitHubPagesBaseUrl();

  return {
    ...appJson.expo,
    experiments: baseUrl ? { baseUrl } : undefined,
  };
};
