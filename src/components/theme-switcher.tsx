'use client';

import { MonitorIcon, MoonIcon, SunIcon } from 'lucide-react';
import { useTheme } from 'next-themes';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export function ThemeSwitcher() {
  const { setTheme } = useTheme();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button aria-label='Change theme' className='relative' size='icon-sm' variant='ghost' />}
      >
        <SunIcon
          aria-hidden='true'
          className='scale-100 rotate-0 opacity-100 transition-[opacity,transform] duration-200 ease-[var(--ease-out)] motion-reduce:transition-none dark:scale-95 dark:-rotate-90 dark:opacity-0'
        />
        <MoonIcon
          aria-hidden='true'
          className='absolute scale-95 rotate-90 opacity-0 transition-[opacity,transform] duration-200 ease-[var(--ease-out)] motion-reduce:transition-none dark:scale-100 dark:rotate-0 dark:opacity-100'
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-36'>
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => setTheme('light')}>
            <SunIcon aria-hidden='true' />
            Light
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setTheme('dark')}>
            <MoonIcon aria-hidden='true' />
            Dark
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setTheme('system')}>
            <MonitorIcon aria-hidden='true' />
            System
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
