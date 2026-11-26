import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, act, cleanup } from '@testing-library/react';
import { ThemeProvider, useTheme } from './ThemeContext';
import { THEME_STORAGE_KEY } from '../constant';
import ChristmasThemeToggle from '../components/christmas/ChristmasThemeToggle';

function ThemeConsumer() {
  const { theme, isChristmas, toggleTheme, setTheme } = useTheme();
  return (
    <div>
      <span data-testid="theme-name">{theme}</span>
      <span data-testid="is-christmas">{String(isChristmas)}</span>
      <button onClick={toggleTheme}>Toggle</button>
      <button onClick={() => setTheme('default')}>Set Default</button>
      <button onClick={() => setTheme('christmas')}>Set Christmas</button>
    </div>
  );
}

describe('ThemeContext and Christmas Theme', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = '';
  });

  afterEach(cleanup);

  it('defaults to christmas theme when no preference is saved', () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    expect(screen.getByTestId('theme-name').textContent).toBe('christmas');
    expect(screen.getByTestId('is-christmas').textContent).toBe('true');
    expect(document.documentElement.classList.contains('theme-christmas')).toBe(true);
  });

  it('restores theme from localStorage if previously stored', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'default');

    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    expect(screen.getByTestId('theme-name').textContent).toBe('default');
    expect(screen.getByTestId('is-christmas').textContent).toBe('false');
    expect(document.documentElement.classList.contains('theme-christmas')).toBe(false);
  });

  it('toggles theme between christmas and default', () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    expect(screen.getByTestId('theme-name').textContent).toBe('christmas');

    act(() => {
      screen.getByText('Toggle').click();
    });

    expect(screen.getByTestId('theme-name').textContent).toBe('default');
    expect(screen.getByTestId('is-christmas').textContent).toBe('false');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('default');
    expect(document.documentElement.classList.contains('theme-christmas')).toBe(false);

    act(() => {
      screen.getByText('Toggle').click();
    });

    expect(screen.getByTestId('theme-name').textContent).toBe('christmas');
    expect(screen.getByTestId('is-christmas').textContent).toBe('true');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('christmas');
    expect(document.documentElement.classList.contains('theme-christmas')).toBe(true);
  });

  it('ChristmasThemeToggle button reflects active state and toggles theme', () => {
    render(
      <ThemeProvider>
        <ChristmasThemeToggle />
      </ThemeProvider>
    );

    const button = screen.getByRole('button', { name: /switch to default theme/i });
    expect(button).toBeTruthy();
    expect(screen.getByText('Holiday')).toBeTruthy();

    act(() => {
      button.click();
    });

    expect(screen.getByRole('button', { name: /switch to christmas theme/i })).toBeTruthy();
    expect(screen.getByText('Theme')).toBeTruthy();
  });
});
