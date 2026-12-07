import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import CommentTree from './CommentTree';

function comment(overrides = {}) {
  return {
    id: 'c1',
    body: 'Top level question',
    bodyHtml: '<p>Top level question</p>',
    deleted: false,
    depth: 1,
    parent: null,
    author: { id: 'u1', name: 'Alice', username: 'alice', isDemo: false },
    score: 2,
    status: 'active',
    isDemo: false,
    editedAt: null,
    createdAt: new Date().toISOString(),
    viewer: { voted: false, isAuthor: true },
    replies: [],
    ...overrides,
  };
}

function reply(id, body, extra = {}) {
  return comment({ id, body, bodyHtml: `<p>${body}</p>`, depth: 2, parent: 'c1', viewer: { voted: false, isAuthor: false }, ...extra });
}

function renderTree(comments, props = {}) {
  return render(
    <MemoryRouter>
      <CommentTree comments={comments} onVote={vi.fn()} onReply={vi.fn()} onEdit={vi.fn()} onDelete={vi.fn()} canInteract {...props} />
    </MemoryRouter>
  );
}

describe('CommentTree', () => {
  it('renders an empty state when there are no comments', () => {
    renderTree([]);
    expect(screen.getByText('No replies yet. Ask the first question.')).toBeInTheDocument();
  });

  it('collapses a thread and expands it again', () => {
    const root = comment();
    renderTree([root]);

    expect(screen.getByText('Top level question')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Collapse' }));
    expect(screen.queryByText('Top level question')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Expand' }));
    expect(screen.getByText('Top level question')).toBeInTheDocument();
  });

  it('shows two replies first and loads the rest on demand', () => {
    const root = comment({ replies: [reply('r1', 'First reply'), reply('r2', 'Second reply'), reply('r3', 'Third reply')] });
    renderTree([root]);

    expect(screen.getByText('First reply')).toBeInTheDocument();
    expect(screen.getByText('Second reply')).toBeInTheDocument();
    expect(screen.queryByText('Third reply')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Load 1 more replies' }));
    expect(screen.getByText('Third reply')).toBeInTheDocument();
  });

  it('posts a reply through the inline form', async () => {
    const onReply = vi.fn().mockResolvedValue(true);
    renderTree([comment()], { onReply });

    fireEvent.click(screen.getAllByRole('button', { name: 'Reply' })[0]);
    fireEvent.change(screen.getByLabelText('Write your reply'), { target: { value: 'A useful answer' } });
    fireEvent.click(screen.getByRole('button', { name: 'Post reply' }));

    expect(onReply).toHaveBeenCalledWith(expect.objectContaining({ id: 'c1' }), 'A useful answer');
  });

  it('offers edit and delete only on your own comment', () => {
    renderTree([comment()]);
    expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
  });
});
