'use client';

import {
  type Column,
  type ColumnDef,
  createSortedRowModel,
  flexRender,
  rowSortingFeature,
  sortFns,
  tableFeatures,
  useTable,
} from '@tanstack/react-table';
import { Link, useRouter } from '@tanstack/react-router';
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon, MoreHorizontalIcon, PencilIcon, Trash2Icon } from 'lucide-react';
import { useState } from 'react';

import { SubmitButton } from '@/components/forms/submit-button';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { deleteSnippetFn } from '@/server/functions';

export type AdminSnippetTableRow = {
  title: string;
  slug: string;
  updatedAt: number;
  updatedAtLabel: string;
  tags: {
    name: string;
    slug: string;
  }[];
};

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns,
});

type AdminTableFeatures = typeof features;

function SortableHeader({
  children,
  column,
}: {
  children: string;
  column: Column<AdminTableFeatures, AdminSnippetTableRow, unknown>;
}) {
  const sorted = column.getIsSorted();
  const SortIcon = sorted === 'asc' ? ArrowUpIcon : sorted === 'desc' ? ArrowDownIcon : ArrowUpDownIcon;

  return (
    <Button
      className={cn('-ml-2', sorted && 'text-primary hover:text-primary')}
      size='sm'
      type='button'
      variant='ghost'
      onClick={column.getToggleSortingHandler()}
    >
      {children}
      <SortIcon aria-hidden='true' data-icon='inline-end' />
    </Button>
  );
}

function DeleteSnippetRowAction({ slug, title }: { slug: string; title: string }) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  async function handleDelete() {
    setIsPending(true);

    try {
      const result = await deleteSnippetFn({ data: { slug } });
      await router.invalidate();
      await router.navigate({ to: result.redirectTo });
    } finally {
      setIsPending(false);
    }
  }

  return (
    <AlertDialog>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button aria-label='Open row actions' size='icon-sm' variant='ghost' />}>
          <MoreHorizontalIcon aria-hidden='true' />
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end' className='w-36'>
          <DropdownMenuGroup>
            <DropdownMenuItem render={<Link params={{ slug }} to='/admin/$slug/edit' />} nativeButton={false}>
              <PencilIcon aria-hidden='true' />
              Edit
            </DropdownMenuItem>
            <AlertDialogTrigger render={<DropdownMenuItem variant='destructive' />} nativeButton={false}>
              <Trash2Icon aria-hidden='true' />
              Delete
            </AlertDialogTrigger>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this snippet?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently removes {title}, its tag joins, and search index entry.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel type='button'>Cancel</AlertDialogCancel>
          <SubmitButton onClick={handleDelete} pending={isPending} pendingLabel='Deleting' variant='destructive'>
            Delete
          </SubmitButton>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

const columns: ColumnDef<AdminTableFeatures, AdminSnippetTableRow>[] = [
  {
    accessorKey: 'title',
    header: ({ column }) => <SortableHeader column={column}>Snippet</SortableHeader>,
    cell: ({ row }) => (
      <div className='flex min-w-56 flex-col gap-1'>
        <Link
          className='font-medium underline-offset-4 hover:underline'
          params={{ slug: row.original.slug }}
          to='/admin/$slug/edit'
        >
          {row.original.title}
        </Link>
        <span className='font-mono text-xs text-muted-foreground'>/{row.original.slug}</span>
      </div>
    ),
  },
  {
    id: 'tags',
    accessorFn: (row) => row.tags.map((tag) => tag.name).join(', '),
    header: 'Tags',
    cell: ({ row }) => (
      <div className='flex min-w-44 flex-wrap gap-1.5'>
        {row.original.tags.length > 0 ? (
          row.original.tags.map((tag) => (
            <Badge key={tag.slug} variant='secondary'>
              {tag.name}
            </Badge>
          ))
        ) : (
          <span className='text-muted-foreground'>No tags</span>
        )}
      </div>
    ),
    enableSorting: false,
  },
  {
    accessorKey: 'updatedAt',
    header: ({ column }) => <SortableHeader column={column}>Updated</SortableHeader>,
    cell: ({ row }) => <span className='whitespace-nowrap text-muted-foreground'>{row.original.updatedAtLabel}</span>,
  },
  {
    id: 'actions',
    cell: ({ row }) => (
      <div className='flex justify-end'>
        <DeleteSnippetRowAction slug={row.original.slug} title={row.original.title} />
      </div>
    ),
    enableSorting: false,
  },
];

export function SnippetsTable({ data }: { data: AdminSnippetTableRow[] }) {
  // TanStack Table is the requested table engine; React Compiler skips this hook safely.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useTable({
    features,
    columns,
    data,
    initialState: {
      sorting: [{ id: 'updatedAt', desc: true }],
    },
  });

  return (
    <Table>
      <TableHeader>
        {table.getHeaderGroups().map((headerGroup) => (
          <TableRow key={headerGroup.id}>
            {headerGroup.headers.map((header) => (
              <TableHead
                aria-sort={
                  header.column.getIsSorted() === 'asc'
                    ? 'ascending'
                    : header.column.getIsSorted() === 'desc'
                      ? 'descending'
                      : undefined
                }
                className={cn(header.id === 'title' && 'pl-6', header.id === 'actions' && 'w-12')}
                key={header.id}
              >
                {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
              </TableHead>
            ))}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {table.getRowModel().rows.map((row) => (
          <TableRow key={row.id}>
            {row.getAllCells().map((cell) => (
              <TableCell
                className={cn(cell.column.id === 'title' && 'pl-6', cell.column.id === 'tags' && 'whitespace-normal')}
                key={cell.id}
              >
                {flexRender(cell.column.columnDef.cell, cell.getContext())}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
