'use client';
import {
  SearchDialog,
  SearchDialogClose,
  SearchDialogContent,
  SearchDialogHeader,
  SearchDialogIcon,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogOverlay,
  type SharedProps,
} from 'fumadocs-ui/components/dialog/search';
import { useStaticSearch } from 'fumadocs-core/search/client';
import { useI18n } from 'fumadocs-ui/contexts/i18n';

const SEARCH_INDEX_VERSION = '2';

export default function DefaultSearchDialog(props: SharedProps) {
  const { locale } = useI18n();
  const activeLocale = locale || 'zh';
  const search = useStaticSearch({
    // Append a format version query key so browsers with a cached v16 Orama
    // payload (`max-age=3600` in public/_headers) fetch the new zbsearch
    // snapshot instead of failing to deserialize, while keeping the
    // `out/api/search/<locale>` static artifact path contract intact.
    from: `/api/search/${activeLocale}?v=${SEARCH_INDEX_VERSION}`,
  });

  return (
    <SearchDialog {...search} {...props}>
      <SearchDialogOverlay />
      <SearchDialogContent>
        <SearchDialogHeader>
          <SearchDialogIcon />
          <SearchDialogInput />
          <SearchDialogClose />
        </SearchDialogHeader>
        <SearchDialogList />
      </SearchDialogContent>
    </SearchDialog>
  );
}
