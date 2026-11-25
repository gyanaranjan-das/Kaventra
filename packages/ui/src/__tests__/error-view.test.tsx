import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ErrorView } from '../index';

describe('ErrorView Component (TVQ-APP-001 Section 14 & TVQ-TEST-001 Section 10)', () => {
  it('renders RFC 7807 problem details fields and retry action', () => {
    const handleReset = vi.fn();
    render(
      <ErrorView
        title="Failed to Load Workspace Projects"
        detail="The database connection timed out during project retrieval."
        status={504}
        instance="urn:tavryqo:workspace:error:9981"
        onReset={handleReset}
      />
    );

    expect(screen.getByText('Failed to Load Workspace Projects')).toBeInTheDocument();
    expect(screen.getByText('The database connection timed out during project retrieval.')).toBeInTheDocument();
    expect(screen.getByText(/urn:tavryqo:workspace:error:9981/)).toBeInTheDocument();

    const retryBtn = screen.getByRole('button', { name: /Try Again/i });
    fireEvent.click(retryBtn);
    expect(handleReset).toHaveBeenCalledTimes(1);
  });
});
