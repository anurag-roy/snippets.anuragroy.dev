'use client';

import { MonitorIcon, MoonIcon, ShieldIcon, SunIcon, SunMoonIcon } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { useTheme } from 'next-themes';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

type SessionUser = {
  name: string;
  email: string;
  image?: string | null;
  username?: string | null;
  displayUsername?: string | null;
};

function getInitials(user: SessionUser) {
  const label = user.name || user.email || user.username || 'User';
  const parts = label.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function UserMenu({ user }: { user: SessionUser }) {
  const { theme, setTheme } = useTheme();
  const selectedTheme = theme ?? 'system';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button aria-label='Open account menu' className='rounded-full p-0' size='icon' variant='ghost' />}
      >
        <Avatar>
          {user.image ? <AvatarImage alt={user.name} src={user.image} /> : null}
          <AvatarFallback>{getInitials(user)}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-64'>
        <DropdownMenuGroup>
          <DropdownMenuLabel className='p-0 font-normal'>
            <div className='flex items-center gap-3 px-2 py-2 text-left'>
              <Avatar>
                {user.image ? <AvatarImage alt={user.name} src={user.image} /> : null}
                <AvatarFallback>{getInitials(user)}</AvatarFallback>
              </Avatar>
              <div className='grid min-w-0 flex-1 gap-0.5'>
                <span className='truncate text-sm font-medium'>{user.name}</span>
                <span className='truncate text-xs text-muted-foreground'>{user.email}</span>
              </div>
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <SunMoonIcon aria-hidden='true' />
              Theme
            </DropdownMenuSubTrigger>
            <DropdownMenuPortal>
              <DropdownMenuSubContent className='w-36'>
                <DropdownMenuCheckboxItem checked={selectedTheme === 'light'} onCheckedChange={() => setTheme('light')}>
                  <SunIcon aria-hidden='true' />
                  Light
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem checked={selectedTheme === 'dark'} onCheckedChange={() => setTheme('dark')}>
                  <MoonIcon aria-hidden='true' />
                  Dark
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem
                  checked={selectedTheme === 'system'}
                  onCheckedChange={() => setTheme('system')}
                >
                  <MonitorIcon aria-hidden='true' />
                  System
                </DropdownMenuCheckboxItem>
              </DropdownMenuSubContent>
            </DropdownMenuPortal>
          </DropdownMenuSub>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem render={<Link to='/admin' />} nativeButton={false}>
            <ShieldIcon aria-hidden='true' />
            Admin
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuItem render={<a href='https://auth.anuragroy.dev/app' />} nativeButton={false}>
          <ShieldIcon aria-hidden='true' />
          Auth app
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
