import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import VoteButton from './VoteButton';

describe('VoteButton', () => {
  it('offers an upvote action, exposes pressed state and calls the handler', () => {
    const onVote = vi.fn();
    render(<VoteButton score={7} onVote={onVote} />);

    const button = screen.getByRole('button', { name: 'Upvote' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText('7')).toBeInTheDocument();

    fireEvent.click(button);
    expect(onVote).toHaveBeenCalledTimes(1);
  });

  it('announces the score politely and switches label when voted', () => {
    render(<VoteButton score={8} voted onVote={() => {}} />);

    expect(screen.getByRole('button', { name: 'Remove upvote' })).toHaveAttribute('aria-pressed', 'true');
    const score = screen.getByText('8');
    expect(score).toHaveAttribute('aria-live', 'polite');
  });

  it('does not call the handler while disabled', () => {
    const onVote = vi.fn();
    render(<VoteButton score={1} onVote={onVote} disabled />);
    fireEvent.click(screen.getByRole('button', { name: 'Upvote' }));
    expect(onVote).not.toHaveBeenCalled();
  });
});
