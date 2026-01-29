import { render, screen } from '@testing-library/react';
import App from './App';

test("affiche le titre de l'agenda", () => {
  render(<App />);
  expect(screen.getByText(/Agenda de la ville d'Arles/i)).toBeInTheDocument();
});
