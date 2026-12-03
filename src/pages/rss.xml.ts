import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPostItems } from '../lib/content';
import { siteConfig } from '../../site.config';

export async function GET(context: APIContext) {
  const items = await getPostItems('en');
  return rss({
    title: `${siteConfig.title} — Articles`,
    description: siteConfig.description,
    site: context.site ?? siteConfig.url,
    items: items.map((item) => ({
      title: item.title,
      pubDate: new Date(`${item.iso}T00:00:00Z`),
      description: item.meta,
      link: item.href
    })),
    customData: '<language>en</language>'
  });
}
