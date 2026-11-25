import React from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Skeleton } from '../index';

describe('Skeleton Loader (TVQ-APP-001 Section 12 & TVQ-TEST-001 Section 3.2)', () => {
  it('renders skeleton element with animate-pulse and background class', () => {
    const { container } = render(<Skeleton className="w-48 h-6" />);
    const el = container.firstChild as HTMLElement;
    expect(el).toBeInTheDocument();
    expect(el).toHaveClass('animate-pulse');
    expect(el).toHaveClass('bg-[#EEF0EC]');
    expect(el).toHaveClass('w-48');
    expect(el).toHaveClass('h-6');
  });
});
