// Images live in public/images/ (copied to dist/images/ as-is, not bundled by webpack).
// Build their URL from the app's base path, so it works with any publicPath
// and when WordPress loads the JS directly (without index.html).
export function img(name) {
  return process.env.BASE_URL + 'images/' + name
}
