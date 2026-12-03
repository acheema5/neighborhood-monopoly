export interface ToastItem {
  id: number;
  message: string;
}

type Listener = (item: ToastItem) => void;

const listeners = new Set<Listener>();
let nextId = 1;

/** Shows a short confirmation pill at the top of the screen. */
export function toast(message: string) {
  const item = { id: nextId++, message };
  listeners.forEach((listener) => listener(item));
}

export function subscribeToToasts(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
