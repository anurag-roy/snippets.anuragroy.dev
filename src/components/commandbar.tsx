'use client';

import {
  FileTextIcon,
  HomeIcon,
  LogInIcon,
  MonitorIcon,
  MoonIcon,
  PlusIcon,
  SearchIcon,
  ShieldIcon,
  SunIcon,
  SunMoonIcon,
  TagIcon,
  XIcon,
  type LucideIcon,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import * as React from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '@/components/ui/command';

type SearchTag = {
  name: string;
  slug: string;
  count: number;
};

type SearchSnippet = {
  title: string;
  slug: string;
  excerpt: string;
  tags: {
    name: string;
    slug: string;
  }[];
};

type SearchResponse = {
  snippets: SearchSnippet[];
  tags: SearchTag[];
  selectedTags: SearchTag[];
};

type SlashCommand = {
  command: string;
  label: string;
  hint: string;
  icon: LucideIcon;
  action: 'home' | 'theme' | 'admin' | 'new' | 'login';
};

function fallbackTag(slug: string): SearchTag {
  return {
    name: slug.replace(/-/g, ' '),
    slug,
    count: 0,
  };
}

function readLocationFilters() {
  if (typeof window === 'undefined') {
    return { query: '', tags: [] as SearchTag[] };
  }

  const params = new URLSearchParams(window.location.search);
  const seen = new Set<string>();
  const tags: SearchTag[] = [];

  for (const rawTag of params.getAll('tag')) {
    const slug = rawTag.trim().toLowerCase();

    if (!slug || seen.has(slug)) {
      continue;
    }

    seen.add(slug);
    tags.push(fallbackTag(slug));
  }

  return {
    query: params.get('q')?.trim() ?? '',
    tags,
  };
}

function buildHomeHref(query: string, tags: SearchTag[]) {
  const params = new URLSearchParams();
  const trimmedQuery = query.trim();

  if (trimmedQuery) {
    params.set('q', trimmedQuery);
  }

  for (const tag of tags) {
    params.append('tag', tag.slug);
  }

  const search = params.toString();
  return search ? `/?${search}` : '/';
}

function mergeSelectedTags(current: SearchTag[], next: SearchTag[]) {
  const nextBySlug = new Map(next.map((tag) => [tag.slug, tag]));
  let changed = false;

  const merged = current.map((tag) => {
    const nextTag = nextBySlug.get(tag.slug);

    if (nextTag && (nextTag.name !== tag.name || nextTag.count !== tag.count)) {
      changed = true;
      return nextTag;
    }

    return tag;
  });

  return changed ? merged : current;
}

function getShortcutParts() {
  if (typeof navigator === 'undefined') {
    return ['Ctrl', 'K'];
  }

  return /Mac|iPhone|iPad|iPod/.test(navigator.platform) ? ['⌘', 'K'] : ['Ctrl', 'K'];
}

export function Commandbar({ isAuthenticated }: { isAuthenticated: boolean }) {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const selectedTheme = theme ?? 'system';
  const tagPointerSelectionRef = React.useRef<string | null>(null);
  const tagPointerSelectionTimeoutRef = React.useRef<number | null>(null);
  const hasFetchedEmptyQueryRef = React.useRef(false);
  const [open, setOpen] = React.useState(false);
  const [input, setInput] = React.useState('');
  const [selectedCommand, setSelectedCommand] = React.useState('');
  const [selectedTags, setSelectedTags] = React.useState<SearchTag[]>([]);
  const [results, setResults] = React.useState<SearchResponse>({
    snippets: [],
    tags: [],
    selectedTags: [],
  });
  const [isLoading, setIsLoading] = React.useState(false);
  const [shortcutParts, setShortcutParts] = React.useState(['Ctrl', 'K']);

  const trimmedInput = input.trim();
  const isSlashMode = trimmedInput.startsWith('/');
  const searchValue = isSlashMode ? '' : trimmedInput;
  const isThemeCommand =
    isSlashMode && (trimmedInput.toLowerCase() === '/theme' || trimmedInput.toLowerCase().startsWith('/theme '));

  React.useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setShortcutParts(getShortcutParts());
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  React.useEffect(
    () => () => {
      if (tagPointerSelectionTimeoutRef.current) {
        window.clearTimeout(tagPointerSelectionTimeoutRef.current);
      }
    },
    []
  );

  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== 'k') {
        return;
      }

      if (!event.metaKey && !event.ctrlKey) {
        return;
      }

      event.preventDefault();
      setOpen((current) => {
        if (current) {
          return false;
        }

        const filters = readLocationFilters();
        setInput(filters.query);
        setSelectedTags(filters.tags);
        setSelectedCommand(filters.query ? 'apply-search' : '');
        setIsLoading(!filters.query && !hasFetchedEmptyQueryRef.current);
        return true;
      });
    }

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  React.useEffect(() => {
    if (!open) {
      return;
    }

    const controller = new AbortController();
    const isInitialEmptyQueryLoad = !searchValue && !hasFetchedEmptyQueryRef.current;

    if (isInitialEmptyQueryLoad) {
      setIsLoading(true);
    }

    const timeout = window.setTimeout(
      async () => {
        const params = new URLSearchParams();

        if (searchValue) {
          params.set('q', searchValue);
        }

        for (const tag of selectedTags) {
          params.append('tag', tag.slug);
        }

        params.set('limit', '6');
        setIsLoading(true);

        try {
          const response = await fetch(`/api/search?${params.toString()}`, {
            signal: controller.signal,
          });

          if (!response.ok) {
            throw new Error('Search request failed.');
          }

          const data = (await response.json()) as SearchResponse;
          setResults(data);
          hasFetchedEmptyQueryRef.current ||= !searchValue;

          if (!searchValue) {
            setSelectedCommand((current) => {
              if (current && current !== '/home') {
                return current;
              }

              const firstSnippet = data.snippets.at(0);

              return firstSnippet ? `snippet-${firstSnippet.slug}` : current;
            });
          }

          if (data.selectedTags.length > 0) {
            setSelectedTags((current) => mergeSelectedTags(current, data.selectedTags));
          }
        } catch (error) {
          if (error instanceof DOMException && error.name === 'AbortError') {
            return;
          }

          setResults({ snippets: [], tags: [], selectedTags: [] });
        } finally {
          if (!controller.signal.aborted) {
            setIsLoading(false);
          }
        }
      },
      searchValue ? 150 : 0
    );

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [open, searchValue, selectedTags]);

  function navigateTo(href: string) {
    setOpen(false);
    router.push(href);
  }

  function openCommandbar() {
    const filters = readLocationFilters();
    setInput(filters.query);
    setSelectedTags(filters.tags);
    setSelectedCommand(filters.query ? 'apply-search' : '');
    setIsLoading(!filters.query && !hasFetchedEmptyQueryRef.current);
    setOpen(true);
  }

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) {
      openCommandbar();
      return;
    }

    setOpen(false);
  }

  function applySearch() {
    navigateTo(buildHomeHref(searchValue, selectedTags));
  }

  function focusCommandInput() {
    window.requestAnimationFrame(() => {
      document.querySelector<HTMLInputElement>("[data-slot='command-input']")?.focus();
    });
  }

  function updateInput(value: string) {
    setInput(value);
    setSelectedCommand(value.trim() && !value.trim().startsWith('/') ? 'apply-search' : '');
  }

  function toggleTag(tag: SearchTag) {
    setSelectedTags((current) =>
      current.some((selectedTag) => selectedTag.slug === tag.slug)
        ? current.filter((selectedTag) => selectedTag.slug !== tag.slug)
        : [...current, tag]
    );
    setSelectedCommand(searchValue ? 'apply-search' : '');
    focusCommandInput();
  }

  function toggleTagFromPointer(tag: SearchTag) {
    tagPointerSelectionRef.current = tag.slug;

    if (tagPointerSelectionTimeoutRef.current) {
      window.clearTimeout(tagPointerSelectionTimeoutRef.current);
    }

    tagPointerSelectionTimeoutRef.current = window.setTimeout(() => {
      if (tagPointerSelectionRef.current === tag.slug) {
        tagPointerSelectionRef.current = null;
      }

      tagPointerSelectionTimeoutRef.current = null;
    }, 300);

    toggleTag(tag);
  }

  function toggleTagFromSelect(tag: SearchTag) {
    if (tagPointerSelectionRef.current === tag.slug) {
      tagPointerSelectionRef.current = null;
      return;
    }

    toggleTag(tag);
  }

  function removeTag(slug: string) {
    setSelectedTags((current) => current.filter((selectedTag) => selectedTag.slug !== slug));
    setSelectedCommand(searchValue ? 'apply-search' : '');
    focusCommandInput();
  }

  function runSlashCommand(action: SlashCommand['action']) {
    switch (action) {
      case 'home':
        navigateTo('/');
        return;
      case 'theme':
        setInput('/theme');
        return;
      case 'admin':
        navigateTo('/admin');
        return;
      case 'new':
        navigateTo('/admin/new');
        return;
      case 'login':
        navigateTo('/login');
        return;
    }
  }

  const slashCommands: SlashCommand[] = [
    {
      command: '/home',
      label: 'Home',
      hint: 'Clear search and filters',
      icon: HomeIcon,
      action: 'home',
    },
    {
      command: '/theme',
      label: 'Theme',
      hint: 'Choose light, dark, or system',
      icon: SunMoonIcon,
      action: 'theme',
    },
    ...(isAuthenticated
      ? [
          {
            command: '/admin',
            label: 'Admin',
            hint: 'Open the snippet admin',
            icon: ShieldIcon,
            action: 'admin' as const,
          },
          {
            command: '/new',
            label: 'New snippet',
            hint: 'Create a snippet',
            icon: PlusIcon,
            action: 'new' as const,
          },
        ]
      : [
          {
            command: '/login',
            label: 'Login',
            hint: 'Open admin login',
            icon: LogInIcon,
            action: 'login' as const,
          },
        ]),
  ];
  const filteredSlashCommands = slashCommands.filter((command) => {
    const query = trimmedInput.toLowerCase();

    if (!query || query === '/') {
      return true;
    }

    return command.command.startsWith(query) || command.label.toLowerCase().includes(query.slice(1));
  });
  const hasSnippetResults = results.snippets.length > 0;
  const selectableTags = results.tags.filter(
    (tag) => !selectedTags.some((selectedTag) => selectedTag.slug === tag.slug)
  );
  const hasTagResults = selectableTags.length > 0;
  const showSearchAction = !isSlashMode && Boolean(searchValue);
  const isWaitingForInitialResults = !isSlashMode && !searchValue && isLoading && !hasFetchedEmptyQueryRef.current;
  const showBlankCommands = !isSlashMode && !searchValue && !isWaitingForInitialResults;
  const showEmpty =
    !isLoading &&
    ((isSlashMode && !isThemeCommand && filteredSlashCommands.length === 0) ||
      (!isSlashMode && !showSearchAction && !hasSnippetResults && !hasTagResults));

  return (
    <>
      <div className='flex items-center gap-2'>
        <Button
          aria-label='Open commandbar'
          className='hidden h-9 w-72 justify-between rounded-full px-3 text-muted-foreground sm:flex'
          onClick={openCommandbar}
          type='button'
          variant='outline'
        >
          <SearchIcon aria-hidden='true' data-icon='inline-start' />
          <span className='truncate'>Search snippets</span>
          <span className='ml-auto flex items-center gap-1'>
            {shortcutParts.map((part) => (
              <kbd
                className='rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.65rem] leading-none text-muted-foreground'
                key={part}
              >
                {part}
              </kbd>
            ))}
          </span>
        </Button>
        <Button
          aria-label='Open commandbar'
          className='sm:hidden'
          onClick={openCommandbar}
          size='icon-sm'
          type='button'
          variant='ghost'
        >
          <SearchIcon aria-hidden='true' />
        </Button>
      </div>
      <CommandDialog
        className='commandbar-dialog sm:max-w-xl md:max-w-2xl'
        description='Search snippets, select tags, and run site commands.'
        open={open}
        onOpenChange={handleOpenChange}
        title='Commandbar'
      >
        <Command onValueChange={setSelectedCommand} shouldFilter={false} value={selectedCommand}>
          <CommandInput
            autoFocus
            onValueChange={updateInput}
            placeholder='Search snippets or type / for commands...'
            value={input}
          />
          {selectedTags.length > 0 ? (
            <div className='flex flex-wrap items-center gap-1.5 border-b border-border/60 px-3 py-2'>
              {selectedTags.map((tag) => (
                <Badge className='tag-pill' key={tag.slug} variant='secondary'>
                  {tag.name}
                  <button aria-label={`Remove ${tag.name} filter`} onClick={() => removeTag(tag.slug)} type='button'>
                    <XIcon aria-hidden='true' />
                  </button>
                </Badge>
              ))}
              <Button className='ml-auto' onClick={() => setSelectedTags([])} size='xs' type='button' variant='ghost'>
                Clear tags
              </Button>
            </div>
          ) : null}
          <CommandList>
            {isSlashMode ? (
              <>
                {isThemeCommand ? (
                  <CommandGroup heading='Theme'>
                    {[
                      {
                        value: 'light',
                        label: 'Light',
                        icon: SunIcon,
                      },
                      {
                        value: 'dark',
                        label: 'Dark',
                        icon: MoonIcon,
                      },
                      {
                        value: 'system',
                        label: 'System',
                        icon: MonitorIcon,
                      },
                    ].map((option) => {
                      const Icon = option.icon;

                      return (
                        <CommandItem
                          data-checked={selectedTheme === option.value ? 'true' : undefined}
                          key={option.value}
                          onSelect={() => {
                            setTheme(option.value);
                            setOpen(false);
                          }}
                          value={`/theme ${option.value}`}
                        >
                          <Icon aria-hidden='true' />
                          <span>{option.label}</span>
                        </CommandItem>
                      );
                    })}
                  </CommandGroup>
                ) : null}
                {filteredSlashCommands.length > 0 && !isThemeCommand ? (
                  <CommandGroup heading='Commands'>
                    {filteredSlashCommands.map((command) => {
                      const Icon = command.icon;

                      return (
                        <CommandItem
                          key={command.command}
                          onSelect={() => runSlashCommand(command.action)}
                          value={command.command}
                        >
                          <Icon aria-hidden='true' />
                          <span>{command.command}</span>
                          <span className='truncate text-muted-foreground'>{command.label}</span>
                          <CommandShortcut>{command.hint}</CommandShortcut>
                        </CommandItem>
                      );
                    })}
                  </CommandGroup>
                ) : null}
              </>
            ) : (
              <>
                {showSearchAction ? (
                  <CommandGroup heading='Search'>
                    <CommandItem onSelect={applySearch} value='apply-search'>
                      <SearchIcon aria-hidden='true' />
                      <span className='truncate'>
                        Search for <span className='font-semibold'>{searchValue}</span>
                      </span>
                      <CommandShortcut>Enter</CommandShortcut>
                    </CommandItem>
                  </CommandGroup>
                ) : null}
                {hasSnippetResults ? (
                  <CommandGroup heading={searchValue ? 'Snippets' : 'Recent snippets'}>
                    {results.snippets.map((snippet) => (
                      <CommandItem
                        className='items-start'
                        key={snippet.slug}
                        onSelect={() => navigateTo(`/${encodeURIComponent(snippet.slug)}`)}
                        value={`snippet-${snippet.slug}`}
                      >
                        <FileTextIcon aria-hidden='true' className='mt-0.5' />
                        <span className='flex min-w-0 flex-1 flex-col gap-1'>
                          <span className='truncate'>{snippet.title}</span>
                          {snippet.excerpt ? (
                            <span className='line-clamp-2 text-xs font-normal text-muted-foreground'>
                              {snippet.excerpt}
                            </span>
                          ) : null}
                          {snippet.tags.length > 0 ? (
                            <span className='flex flex-wrap gap-1'>
                              {snippet.tags.slice(0, 3).map((tag) => (
                                <span
                                  className='rounded-full bg-secondary px-1.5 py-0.5 text-[0.65rem] font-medium text-secondary-foreground'
                                  key={tag.slug}
                                >
                                  {tag.name}
                                </span>
                              ))}
                            </span>
                          ) : null}
                        </span>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                ) : null}
                {hasTagResults ? (
                  <>
                    {hasSnippetResults || showSearchAction ? <CommandSeparator /> : null}
                    <CommandGroup heading={searchValue ? 'Tags' : 'Top tags'}>
                      {selectableTags.map((tag) => (
                        <CommandItem
                          key={tag.slug}
                          onMouseDown={(event) => {
                            event.preventDefault();
                            toggleTagFromPointer(tag);
                          }}
                          onSelect={() => toggleTagFromSelect(tag)}
                          value={`tag-${tag.slug}`}
                        >
                          <TagIcon aria-hidden='true' />
                          <span>{tag.name}</span>
                          <CommandShortcut>
                            {tag.count} {tag.count === 1 ? 'snippet' : 'snippets'}
                          </CommandShortcut>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </>
                ) : null}
                {showBlankCommands ? (
                  <>
                    {hasSnippetResults || hasTagResults ? <CommandSeparator /> : null}
                    <CommandGroup heading='Commands'>
                      {slashCommands.map((command) => {
                        const Icon = command.icon;

                        return (
                          <CommandItem
                            key={command.command}
                            onSelect={() => runSlashCommand(command.action)}
                            value={command.command}
                          >
                            <Icon aria-hidden='true' />
                            <span>{command.command}</span>
                            <span className='truncate text-muted-foreground'>{command.label}</span>
                          </CommandItem>
                        );
                      })}
                    </CommandGroup>
                  </>
                ) : null}
              </>
            )}
            {isLoading ? <div className='px-4 py-3 text-sm text-muted-foreground'>Searching...</div> : null}
            {showEmpty ? <CommandEmpty>No results found.</CommandEmpty> : null}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
