'use client';

import Link from 'fumadocs-core/link';
import { usePathname } from 'fumadocs-core/framework';
import { Fragment, useRef, useState } from 'react';
import type { ComponentProps } from 'react';
import { NavigationMenu } from '@base-ui/react/navigation-menu';
import { useDocsLayout } from 'fumadocs-ui/layouts/docs';
import { isLinkItemActive } from 'fumadocs-ui/layouts/shared';
import type { LinkItemType } from 'fumadocs-ui/layouts/shared';
import { ChevronDown, Languages, SidebarIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

// Desktop docs pages ship without a top navbar in fumadocs' default docs
// layout (the header slot is mobile-only). This slot replacement renders the
// same navigation-menu bar as the home layout, while keeping the default
// mobile behavior (title + search + sidebar trigger).
export function DocsMegaHeader(props: ComponentProps<'header'>) {
  const pathname = usePathname();
  const [menuState, setMenuState] = useState<{ pathname: string; value: string | null }>({
    pathname,
    value: null,
  });
  const value = menuState.pathname === pathname ? menuState.value : null;
  const handleValueChange = (next: string | null) => {
    setMenuState({ pathname, value: next });
  };
  const listRef = useRef<HTMLUListElement>(null);
  const { navItems, slots, props: layoutProps } = useDocsLayout();
  const { nav } = layoutProps;
  const secondaryItems = navItems.filter(
    (item) => item.type === 'icon' || item.type === 'button',
  );
  const primaryItems = navItems.filter(
    (item) => item.type !== 'icon' && item.type !== 'button',
  );

  return (
    <header
      id="nd-subnav"
      {...props}
      className={cn(
        '[grid-area:header] sticky top-(--fd-docs-row-1) z-30 h-(--fd-header-height) layout:[--fd-header-height:--spacing(14)] border-b backdrop-blur-lg transition-colors bg-fd-background/80',
        props.className,
      )}
    >
      <NavigationMenu.Root
        aria-label="Primary navigation"
        value={value}
        onValueChange={handleValueChange}
        className="flex h-full w-full flex-col"
      >
        <NavigationMenu.List
          ref={listRef}
          render={<div />}
          className="flex h-(--fd-header-height) w-full items-center px-4"
        >
          {slots.navTitle && (
            <slots.navTitle className="inline-flex items-center gap-2.5 whitespace-nowrap font-semibold" />
          )}
          {nav?.children}
          <ul className="flex flex-row items-center gap-0.5 px-4 whitespace-nowrap max-xl:hidden">
            {primaryItems.map((item, i) => (
              <MegaNavItem key={i} item={item} pathname={pathname} />
            ))}
          </ul>
          <div className="flex min-w-0 flex-row items-center justify-end gap-1.5 flex-1 max-lg:hidden">
            {slots.searchTrigger && (
              <>
                {/* The docs header only spans the main grid column, so the
                    full search input only fits on very wide screens; below
                    2xl the compact icon takes over (the sidebar keeps the
                    full search box at all widths). */}
                <slots.searchTrigger.full
                  hideIfDisabled
                  className="hidden w-full min-w-0 rounded-full ps-2.5 max-w-[240px] 2xl:block"
                />
                <slots.searchTrigger.sm hideIfDisabled className="p-2 2xl:hidden" />
              </>
            )}
            {slots.themeSwitch && <slots.themeSwitch className="shrink-0" />}
            {slots.languageSelect && (
              <span className="inline-flex shrink-0">
                <slots.languageSelect.root>
                  <Languages className="size-5" />
                </slots.languageSelect.root>
              </span>
            )}
            <ul className="flex flex-row gap-2 items-center shrink-0 empty:hidden">
              {secondaryItems.map((item, i) => (
                <li key={i} className="list-none">
                  {item.type === 'button' ? (
                    <NavigationMenu.Link
                      closeOnClick
                      render={
                        <Link
                          href={item.url}
                          external={item.external}
                          className="inline-flex items-center gap-1.5 rounded-md border border-fd-border bg-fd-background px-2.5 py-1 text-sm font-medium text-fd-foreground no-underline hover:bg-fd-accent"
                        >
                          {item.icon}
                          {item.text}
                        </Link>
                      }
                    />
                  ) : (
                    <NavigationMenu.Link
                      closeOnClick
                      render={
                        <Link
                          href={item.url}
                          external={item.external}
                          aria-label={'label' in item ? item.label : undefined}
                          className="inline-flex p-1.5 text-fd-muted-foreground transition-colors hover:text-fd-accent-foreground"
                        >
                          {item.icon}
                        </Link>
                      }
                    />
                  )}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-row items-center ms-auto -me-1 lg:hidden">
            {slots.searchTrigger && (
              <slots.searchTrigger.sm hideIfDisabled className="p-2" />
            )}
            {slots.sidebar && (
              <slots.sidebar.trigger
                className={cn(
                  'inline-flex items-center justify-center p-2 text-fd-muted-foreground [&_svg]:size-5',
                )}
              >
                <SidebarIcon />
              </slots.sidebar.trigger>
            )}
          </div>
        </NavigationMenu.List>
        <NavigationMenu.Portal>
          <NavigationMenu.Positioner
            side="bottom"
            anchor={listRef}
            collisionPadding={{ top: 5, bottom: 5 }}
            className="z-40 box-border h-(--positioner-height) w-(--anchor-width) max-w-(--available-width) duration-(--duration) ease-(--easing) before:absolute before:content-[''] data-instant:transition-none data-[side=bottom]:before:top-[-10px] data-[side=bottom]:before:right-0 data-[side=bottom]:before:left-0 data-[side=bottom]:before:h-2.5"
            style={
              {
                '--duration': '0.35s',
                '--easing': 'cubic-bezier(0.22, 1, 0.36, 1)',
              } as React.CSSProperties
            }
          >
            <NavigationMenu.Popup className="relative h-(--popup-height) max-h-[calc(100dvh-4.5rem)] w-full rounded-b-xl border border-t-0 border-fd-border bg-fd-background text-fd-popover-foreground shadow-xl transition-[opacity,width,height] duration-(--duration) ease-(--easing) data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:opacity-0">
              <NavigationMenu.Viewport className="relative size-full overflow-hidden" />
            </NavigationMenu.Popup>
          </NavigationMenu.Positioner>
        </NavigationMenu.Portal>
      </NavigationMenu.Root>
    </header>
  );
}

function MegaNavItem({
  item,
  pathname,
}: {
  item: LinkItemType;
  pathname: string;
}) {
  const active = isLinkItemActive(item, pathname);

  if (item.type === 'custom') return <Fragment>{item.children}</Fragment>;

  if (item.type === 'menu') {
    return (
      <NavigationMenu.Item className="list-none">
        <NavigationMenu.Trigger
          data-active={active || undefined}
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-2 text-sm whitespace-nowrap text-fd-muted-foreground transition-colors hover:text-fd-accent-foreground data-[active=true]:text-fd-primary data-popup-open:text-fd-accent-foreground [&_svg]:size-3 xl:px-2"
        >
          {item.url ? (
            <Link href={item.url} className="no-underline hover:text-inherit">
              {item.text}
            </Link>
          ) : (
            item.text
          )}
          <ChevronDown />
        </NavigationMenu.Trigger>
        <NavigationMenu.Content className="grid h-full max-h-[calc(100dvh-4.5rem)] w-(--anchor-width) max-w-(--available-width) grid-cols-1 gap-2 overflow-y-auto overscroll-contain p-4 transition-[opacity,transform,translate] duration-(--duration) ease-(--easing) data-starting-style:opacity-0 data-ending-style:opacity-0 md:grid-cols-2 lg:grid-cols-3">
          {item.items.map((child, j) => {
            if (child.type === 'custom') {
              return <Fragment key={j}>{child.children}</Fragment>;
            }
            return (
              <NavigationMenu.Link
                key={`${j}-${child.url}`}
                closeOnClick
                render={
                  <Link
                    href={child.url}
                    external={child.external}
                    className="flex flex-col gap-2 rounded-lg border bg-fd-card p-3 no-underline transition-colors hover:bg-fd-accent/80 hover:text-fd-accent-foreground"
                  >
                    {child.menu?.banner ??
                      (child.icon ? (
                        <div className="w-fit rounded-md border bg-fd-muted p-1 [&_svg]:size-4">
                          {child.icon}
                        </div>
                      ) : null)}
                    <p className="text-base font-medium">{child.text}</p>
                    <p className="text-sm text-fd-muted-foreground empty:hidden">
                      {child.description}
                    </p>
                  </Link>
                }
              />
            );
          })}
        </NavigationMenu.Content>
      </NavigationMenu.Item>
    );
  }

  return (
    <NavigationMenu.Item className="list-none">
      <NavigationMenu.Link
        closeOnClick
        render={
          <Link
            href={item.url}
            external={item.external}
            data-active={active || undefined}
            className="inline-flex items-center gap-1 rounded-md px-1.5 py-2 text-sm whitespace-nowrap text-fd-muted-foreground no-underline transition-colors hover:text-fd-accent-foreground data-[active=true]:text-fd-primary xl:px-2"
          >
            {item.icon}
            {item.text}
          </Link>
        }
      />
    </NavigationMenu.Item>
  );
}
