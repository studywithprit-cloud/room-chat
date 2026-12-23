import { fireEvent, render, screen } from '@testing-library/react';
import { io } from 'socket.io-client';
import App from './App';

jest.mock('socket.io-client', () => {
  const socket = { on: jest.fn(), off: jest.fn(), emit: jest.fn() };
  return { io: () => socket };
});

const originalFetch = global.fetch;
afterEach(() => { global.fetch = originalFetch; });

test('joining a named room opens the message composer', async () => {
  global.fetch = jest.fn().mockResolvedValue({ json: async () => ({ name: 'Alex' }) });
  render(<App />);
  const join = screen.getByRole('button', { name: /join chat room/i });
  fireEvent.click(join);
  expect(io().emit).not.toHaveBeenCalled();
  fireEvent.change(screen.getByPlaceholderText('Enter Room Name'), { target: { value: 'lobby' } });
  fireEvent.click(join);
  expect(io().emit).toHaveBeenCalledWith('joinRoom', 'lobby');
  expect(await screen.findByPlaceholderText('Type message...')).toBeInTheDocument();
});
