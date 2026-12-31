// Docusaurus and html-webpack-plugin use require(), html-minifier exports ESM.
exports.minify = async (html, options) => {
  const { minify } = await import('html-minifier');
  const config = { ...options };
  for (const key of ['sortClassName', 'removeScriptTypeAttributes', 'removeStyleLinkTypeAttributes']) {
    delete config[key];
  }
  return minify(html, config);
};
