import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from '../index';

describe('Button Component (TVQ-DS-001 Section 10.1 & TVQ-TEST-001 Section 3.2)', () => {
  it('renders with default primary variant and medium size', () => {
    render(<Button>Submit Plan</Button>);
    const btn = screen.getByRole('button', { name: /Submit Plan/i });
    expect(btn).toBeInTheDocument();
    expect(btn).toHaveClass('bg-[#345CF5]');
  });

  it('renders with secondary variant', () => {
    render(<Button variant="secondary">Cancel</Button>);
    const btn = screen.getByRole('button', { name: /Cancel/i });
    expect(btn).toHaveClass('bg-white');
    expect(btn).toHaveClass('border-[#D7DDD7]');
  });

  it('renders with danger variant', () => {
    render(<Button variant="danger">Delete Workspace</Button>);
    const btn = screen.getByRole('button', { name: /Delete Workspace/i });
    expect(btn).toHaveClass('bg-[#C43D42]');
  });

  it('triggers onClick handler when clicked', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Trigger Action</Button>);
    fireEvent.click(screen.getByRole('button', { name: /Trigger Action/i }));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('does not trigger onClick when disabled', () => {
    const handleClick = vi.fn();
    render(<Button disabled onClick={handleClick}>Disabled Action</Button>);
    const btn = screen.getByRole('button', { name: /Disabled Action/i });
    expect(btn).toBeDisabled();
    fireEvent.click(btn);
    expect(handleClick).not.toHaveBeenCalled();
  });
});
