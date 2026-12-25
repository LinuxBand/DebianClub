import { notFound } from 'next/navigation';
import type * as PageTree from 'fumadocs-core/page-tree';
import { initAdvancedSearch, type AdvancedIndex, type SearchServer } from 'fumadocs-core/search/server';
import { source } from '@/lib/source';
import { i18n } from '@/lib/i18n';

export const revalidate = false;

const servers = new Map<string, Promise<SearchServer<Record<string, unknown>>>>();

function isBreadcrumbItem(item: unknown): item is string {
  return typeof item === 'string' && item.length > 0;
}

function collectBreadcrumbs(
  folder: PageTree.Root | PageTree.Folder,
  parents: string[],
  out: Map<string, string[]>,
) {
  const path = isBreadcrumbItem(folder.name) ? [...parents, folder.name] : parents;
  if ('index' in folder && folder.index && !out.has(folder.index.url)) {
    out.set(folder.index.url, path);
  }
  let current = path;
  for (const node of folder.children) {
    if (node.type === 'separator') {
      current = isBreadcrumbItem(node.name) ? [...path, node.name] : path;
    } else if (node.type === 'folder') {
      collectBreadcrumbs(node, current, out);
    } else if (!out.has(node.url)) {
      out.set(node.url, current);
    }
  }
  return out;
}

async function buildSearchServer(locale: string) {
  const tree = source.getPageTree(locale);
  const breadcrumbs = collectBreadcrumbs(tree, [], new Map());
  const pages = source.getPages(locale);
  const indexes: AdvancedIndex[] = await Promise.all(
    pages.map(async (page) => {
      const structuredData =
        typeof page.data.structuredData === 'function'
          ? await page.data.structuredData()
          : page.data.structuredData;
      return {
        id: page.url,
        title: page.data.title,
        description: page.data.description,
        url: page.url,
        structuredData,
        breadcrumbs: breadcrumbs.get(page.url),
      };
    }),
  );
  return initAdvancedSearch({ indexes }) as SearchServer<Record<string, unknown>>;
}

async function getSearchServer(locale: string) {
  if (process.env.NODE_ENV !== 'production') {
    return buildSearchServer(locale);
  }
  let promise = servers.get(locale);
  if (!promise) {
    promise = buildSearchServer(locale);
    servers.set(locale, promise);
    promise.catch(() => {
      if (servers.get(locale) === promise) {
        servers.delete(locale);
      }
    });
  }
  return promise;
}

export function generateStaticParams() {
  return i18n.languages.map((locale) => ({ locale }));
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ locale: string }> },
) {
  const { locale } = await params;
  if (!(i18n.languages as readonly string[]).includes(locale)) {
    notFound();
  }
  const server = await getSearchServer(locale);
  return Response.json(await server.export());
}
