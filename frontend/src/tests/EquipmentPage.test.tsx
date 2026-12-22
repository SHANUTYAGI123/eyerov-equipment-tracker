import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EquipmentFormModal } from '../components/EquipmentFormModal';
import { ToastProvider } from '../context/ToastContext';
import { EquipmentPage } from '../pages/EquipmentPage';
import { equipmentApi } from '../services/api';

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 'u1', name: 'Test Admin', email: 'admin@eyerov.com', role: 'ADMIN' },
    isLoading: false,
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
  }),
}));

vi.mock('../services/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../services/api')>();
  return {
    ...actual,
    equipmentApi: {
      list: vi.fn(),
      getById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      updateStatus: vi.fn(),
      remove: vi.fn(),
    },
  };
});

function renderWithProviders(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <MemoryRouter>{ui}</MemoryRouter>
      </ToastProvider>
    </QueryClientProvider>
  );
}

describe('Frontend Equipment UI & Form Validation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('validates EquipmentFormModal required fields', async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();

    render(
      <EquipmentFormModal
        isOpen={true}
        isSubmitting={false}
        onClose={vi.fn()}
        onSubmit={onSubmit}
      />
    );

    await user.click(screen.getByRole('button', { name: /add equipment/i }));
    expect(
      await screen.findByText(/equipment name must be at least 2 characters/i)
    ).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('renders equipment list and handles status change', async () => {
    vi.mocked(equipmentApi.list).mockResolvedValue({
      items: [
        {
          _id: 'eq1',
          name: 'TUNA Main Camera',
          type: 'Camera',
          status: 'OPERATIONAL',
          createdBy: 'u1',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ],
      stats: {
        total: 1,
        operational: 1,
        underMaintenance: 0,
        faulty: 0,
        decommissioned: 0,
      },
      pagination: { page: 1, limit: 8, total: 1, totalPages: 1 },
    });

    vi.mocked(equipmentApi.updateStatus).mockResolvedValue({
      _id: 'eq1',
      name: 'TUNA Main Camera',
      type: 'Camera',
      status: 'FAULTY',
      createdBy: 'u1',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    const user = userEvent.setup();
    renderWithProviders(<EquipmentPage />);

    expect(await screen.findByText('TUNA Main Camera')).toBeInTheDocument();

    const statusSelect = screen.getByLabelText('Change status for TUNA Main Camera');
    await user.selectOptions(statusSelect, 'FAULTY');

    await waitFor(() => {
      expect(equipmentApi.updateStatus).toHaveBeenCalledWith('eq1', 'FAULTY');
    });
  });

  it('renders error state when API fails', async () => {
    vi.mocked(equipmentApi.list).mockRejectedValue(new Error('Network error'));
    renderWithProviders(<EquipmentPage />);
    expect(
      await screen.findByText(/unable to load equipment records/i)
    ).toBeInTheDocument();
  });
});
