import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import EmergencySOSView from '../sos/EmergencySOSView';

vi.mock('../../services/workflowApi', () => ({ default: { logAction: vi.fn() } }));

describe('SOS', () => {
  it('shows the SOS button', () => {
    render(<EmergencySOSView />);
    expect(screen.getByRole('button', { name: /hold for 2 seconds to broadcast sos/i })).toBeInTheDocument();
  });

  it('shows the emergency modal content when opened in modal mode', () => {
    render(<EmergencySOSView isModal onClose={vi.fn()} />);
    expect(screen.getByRole('heading', { name: /get emergency help/i })).toBeInTheDocument();
  });

  it('closes the SOS modal when Close is clicked', () => {
    const onClose = vi.fn();
    render(<EmergencySOSView isModal onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: /close emergency modal/i }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});
