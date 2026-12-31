const repository = process.env.GITHUB_REPOSITORY;
const [owner, project] = (repository || '').split('/');
const url = owner ? 'https://' + owner.toLowerCase() + '.github.io' : 'http://localhost:4173';
const root = project && project.toLowerCase() !== owner.toLowerCase() + '.github.io'
  ? '/' + project + '/' : '/';

/** @type {import('@docusaurus/types').Config} */
module.exports = {
  title: 'PaceKit',
  tagline: 'Планирование темпа забега',
  url,
  baseUrl: root + 'docs/',
  trailingSlash: true,
  onBrokenLinks: 'throw',
  i18n: { defaultLocale: 'ru', locales: ['ru'] },
  presets: [['classic', {
    blog: false,
    pages: false,
    docs: { routeBasePath: '/', sidebarPath: require.resolve('./sidebars.js') },
    theme: { customCss: require.resolve('./theme.css') },
  }]],
  themeConfig: {
    navbar: {
      title: 'PaceKit',
      items: [
        { type: 'docSidebar', sidebarId: 'guide', label: 'Руководство', position: 'left' },
        { href: url + root, label: 'Калькулятор', position: 'right', target: '_self' },
        ...(repository ? [{ href: 'https://github.com/' + repository, label: 'GitHub', position: 'right' }] : []),
      ],
    },
  },
};
