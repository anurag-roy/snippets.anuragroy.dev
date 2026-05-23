'use client';

import { PlusIcon, XIcon } from 'lucide-react';
import { useMemo, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { normalizeTags } from '@/lib/snippet-normalize';

export function TagInput({ defaultTags }: { defaultTags: string[] }) {
  const [tags, setTags] = useState(() => normalizeTags(defaultTags));
  const [draft, setDraft] = useState('');
  const value = useMemo(() => tags.map((tag) => tag.name).join(', '), [tags]);

  function addDraft() {
    const nextTags = normalizeTags([...tags.map((tag) => tag.name), draft]);
    setTags(nextTags);
    setDraft('');
  }

  function removeTag(slug: string) {
    setTags((current) => current.filter((tag) => tag.slug !== slug));
  }

  return (
    <div className='flex flex-col gap-3'>
      <input name='tags' type='hidden' value={value} />
      {tags.length > 0 ? (
        <div className='flex flex-wrap gap-2'>
          {tags.map((tag) => (
            <Badge className='tag-pill' key={tag.slug} variant='secondary'>
              {tag.name}
              <button
                aria-label={`Remove ${tag.name}`}
                className='-mr-1 inline-flex rounded-full outline-none hover:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-ring'
                type='button'
                onClick={() => removeTag(tag.slug)}
              >
                <XIcon aria-hidden='true' className='size-2.5!' />
              </button>
            </Badge>
          ))}
        </div>
      ) : null}
      <div className='flex gap-2'>
        <Input
          aria-label='Add tag'
          placeholder='typescript, cloudflare, ui'
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ',') {
              event.preventDefault();
              addDraft();
            }
          }}
        />
        <Button aria-label='Add tag' size='icon' type='button' variant='outline' onClick={addDraft}>
          <PlusIcon aria-hidden='true' />
        </Button>
      </div>
    </div>
  );
}
