import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Badge } from '../index';

describe('Badge Component (TVQ-DS-001 Section 10.7 & TVQ-TEST-001 Section 3.2)', () => {
  it('renders ACTIVE status badge correctly', () => {
    render(<Badge status="ACTIVE" />);
    const badge = screen.getByText('ACTIVE');
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveClass('bg-[#E8F5E9]');
    expect(badge).toHaveClass('text-[#1F8754]');
  });

  it('renders PENDING status badge correctly', () => {
    render(<Badge status="PENDING" />);
    const badge = screen.getByText('PENDING');
    expect(badge).toHaveClass('bg-[#FFF8E1]');
    expect(badge).toHaveClass('text-[#A56A12]');
  });

  it('renders IN_REVIEW status badge with custom label', () => {
    render(<Badge status="IN_REVIEW">Under Client Review</Badge>);
    expect(screen.getByText('Under Client Review')).toBeInTheDocument();
    expect(screen.getByText('Under Client Review')).toHaveClass('bg-[#E9EDFF]');
  });

  it('renders REJECTED status badge correctly', () => {
    render(<Badge status="REJECTED" />);
    const badge = screen.getByText('REJECTED');
    expect(badge).toHaveClass('bg-[#FFEBEE]');
    expect(badge).toHaveClass('text-[#C43D42]');
  });
});
