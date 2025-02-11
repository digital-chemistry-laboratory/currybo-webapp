import { normalizePages } from 'nextra/normalize-pages';
import { getPageMap } from 'nextra/page-map';
import { Cards, Card } from '@/components/docs/cards';
import { IconArrowRight } from "@tabler/icons-react";

export async function getPosts({ path }: { path: string }) {
  const { directories } = normalizePages({
    list: await getPageMap(path),
    route: path
  })
  return directories
    .filter(post => post.name !== 'index');
}

export default async function MethodCards({ path }: { path: string }) {
  const dirs = await getPosts({ path });
  return (
    <Cards>
      {dirs.map((dir, i) => (
        <Card
          title={dir.frontMatter?.title || dir.name}
          href={dir.route}
          icon={<IconArrowRight />}
          description={dir.frontMatter?.description}
          key={i}
        />
      ))}
    </Cards>
  );
}
