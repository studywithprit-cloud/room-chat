import { act, fireEvent, render, screen } from '@testing-library/react';
import { io } from 'socket.io-client';
import App from './App';

jest.mock('socket.io-client', () => {
  const socket = { connect: jest.fn(), disconnect: jest.fn(), on: jest.fn(), off: jest.fn(), emit: jest.fn() };
  return { io: () => socket };
});

const originalFetch = global.fetch;
afterEach(() => { global.fetch = originalFetch; });

test('joining a named room opens the message composer', async () => {
  global.fetch = jest.fn().mockResolvedValue({ok:true, json: async () => ({ name: 'Alex', token: 'demo' }) });

  const {container}=render(<App />);
  await act(async()=>{ fireEvent.submit(container.querySelector("form")); });
  const join = screen.getByRole('button', { name: /join chat room/i });
  fireEvent.click(join);
  expect(io().emit).not.toHaveBeenCalled();
  fireEvent.change(screen.getByPlaceholderText('Enter Room Name'), { target: { value: 'lobby' } });
  fireEvent.click(join);
  expect(io().emit).toHaveBeenCalledWith('joinRoom', 'lobby');
  const loaded = io().on.mock.calls.find(([event]) => event === "loadMessages")[1];
  act(()=>loaded([]));
  expect(await screen.findByPlaceholderText('Type message...')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button',{name:'Sign out'}));
  expect(localStorage.getItem("token")).toBeNull();
  expect(screen.getByRole("button",{name:"Sign in"})).toBeInTheDocument();
});
