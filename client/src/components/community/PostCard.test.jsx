import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import PostCard from './PostCard';

const post = {
  id: 'post-1',
  type: 'story',
  title: 'A slow week in Bundi',
  excerpt: 'We stayed four nights and still did not see everything.',
  bodyHtml: '<p>Body</p>',
  images: [{ url: 'https://example.test/bundi.webp', alt: 'A blue haveli courtyard in Bundi' }],
  board: { id: 'b1', slug: 'rajasthan', name: 'Rajasthan', kind: 'state' },
  author: { id: 'u1', name: 'Alice', username: 'alice', role: 'traveler', isDemo: false },
  destinationName: 'Bundi',
  language: 'en',
  score: 5,
  commentsCount: 3,
  status: 'active',
  official: true,
  isDemo: true,
  editedAt: '2026-01-01T00:00:00.000Z',
  createdAt: new Date().toISOString(),
  viewer: { voted: false, saved: false, isAuthor: false },
};

function renderCard(overrides = {}) {
  return render(
    <MemoryRouter>
      <PostCard post={post} onVote={vi.fn()} onSave={vi.fn()} canInteract {...overrides} />
    </MemoryRouter>
  );
}

describe('PostCard', () => {
  it('shows board, author, badges, edited marker and photo alt text', () => {
    renderCard();

    expect(screen.getByRole('link', { name: 'A slow week in Bundi' })).toHaveAttribute('href', '/community/post/post-1');
    expect(screen.getByText('c/rajasthan')).toBeInTheDocument();
    expect(screen.getByText('u/alice')).toBeInTheDocument();
    expect(screen.getByText('Official')).toBeInTheDocument();
    expect(screen.getByText('Demo')).toBeInTheDocument();
    expect(screen.getByText('edited')).toBeInTheDocument();
    expect(screen.getByText('Bundi')).toBeInTheDocument();
    expect(screen.getByAltText('A blue haveli courtyard in Bundi')).toBeInTheDocument();
  });

  it('updates the visible score from the server response', async () => {
    const onVote = vi.fn().mockResolvedValue({ voted: true, score: 6 });
    renderCard({ onVote });

    fireEvent.click(screen.getByRole('button', { name: 'Upvote' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Remove upvote' })).toHaveAttribute('aria-pressed', 'true'));
    expect(screen.getByText('6')).toBeInTheDocument();
    expect(onVote).toHaveBeenCalledWith(post);
  });

  it('asks a guest to sign in instead of voting', () => {
    const onRequireAuth = vi.fn();
    const onVote = vi.fn();
    renderCard({ canInteract: false, onRequireAuth, onVote });

    fireEvent.click(screen.getByRole('button', { name: 'Upvote' }));
    expect(onRequireAuth).toHaveBeenCalledTimes(1);
    expect(onVote).not.toHaveBeenCalled();
  });
});
