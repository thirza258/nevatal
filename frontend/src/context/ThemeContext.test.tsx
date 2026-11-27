import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { ThemeProvider, useTheme } from './ThemeContext';

function ThemeConsumer() {
  const { theme, isChristmas } = useTheme();
  return (
    <div>
      <span data-testid="theme-name">{theme}</span>
      <span data-testid="is-christmas">{String(isChristmas)}</span>
    </div>
  );
}

describe('ThemeContext and Christmas Theme', () => {
  beforeEach(() => {
    document.documentElement.className = '';
  });

  afterEach(cleanup);

  it('defaults to christmas theme and applies theme-christmas class', () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    expect(screen.getByTestId('theme-name').textContent).toBe('christmas');
    expect(screen.getByTestId('is-christmas').textContent).toBe('true');
    expect(document.documentElement.classList.contains('theme-christmas')).toBe(true);
  });
});
