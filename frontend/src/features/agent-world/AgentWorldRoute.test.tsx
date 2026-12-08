import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../../App';

const client = vi.hoisted(() => ({
  post: vi.fn(),
  get: vi.fn(),
  delete: vi.fn(),
  interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } },
}));

vi.mock('axios', async (importOriginal) => {
  const actual = await importOriginal<typeof import('axios')>();
  return { ...actual, default: { ...actual.default, create: () => client } };
});

beforeEach(() => {
  vi.clearAllMocks();
  client.get.mockImplementation(async (path: string) => {
    if (path === '/history/') return { data: { data: [] } };
    if (path === '/models/') return { data: { data: { provider: '', models: [], default_model: '' } } };
    if (path === '/usage/') return { data: { data: { totals: { cost: 0 } } } };
    return { data: { data: true } };
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Agent World route', () => {
  it('renders the section inside the signed-in workspace with both buildings', async () => {
    render(
      <MemoryRouter initialEntries={['/agents']}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByRole('heading', { name: 'Agent World' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Apartment building' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Office building' })).toBeTruthy();
    expect(screen.getByText(/No agents registered yet/)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Agent World' })).toBeTruthy();
  });
});