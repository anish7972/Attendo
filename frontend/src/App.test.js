import React from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';

jest.mock(
    'react-router-dom',
    () => ({
        BrowserRouter: ({ children }) => <div>{children}</div>,
        Routes: ({ children }) => <div>{children}</div>,
        Route: ({ element }) => <div>{element || null}</div>,
        Navigate: () => null,
        Outlet: () => null,
        Link: ({ children }) => <span>{children}</span>,
        NavLink: ({ children }) => <span>{children}</span>,
        useNavigate: () => jest.fn()
    }),
    { virtual: true }
);

test('renders Attendo application login branding', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /attendo/i })).toBeInTheDocument();
});
