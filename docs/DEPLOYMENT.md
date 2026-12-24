# Deployment

The site is static: no package install or build step is needed. The GitHub Actions workflow publishes the repository root to GitHub Pages on pushes to main.

If Pages has not been enabled for the repository, visit Settings → Pages and select GitHub Actions as the source. The workflow also requests automatic Pages enablement through configure-pages. Check Actions for a green deployment run and Pages settings for the final URL.
