import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { App } from '../App.jsx';
import { createDemoStore } from '../data/demoStore.js';

function start(path = '/', store = createDemoStore()) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App store={store} />
    </MemoryRouter>,
  );
  return { user: userEvent.setup(), store };
}

async function signIn(user, email = 'crew@demo.test', password = 'demo') {
  await user.type(await screen.findByLabelText('Email'), email);
  await user.type(screen.getByLabelText('Password'), password);
  await user.click(screen.getByRole('button', { name: 'Sign in' }));
}

const goTo = async (user, name) => user.click(await screen.findByRole('link', { name }));
const ticket = (name) => screen.queryByRole('listitem', { name: `Order for ${name}` });

describe('signing in', () => {
  it('asks for a session, explains a wrong password, and returns to the page that was asked for', async () => {
    const { user } = start('/kitchen');
    await signIn(user, 'crew@demo.test', 'nope');
    expect(await screen.findByRole('alert')).toHaveTextContent('That password is not right');
    await user.clear(screen.getByLabelText('Email'));
    await user.clear(screen.getByLabelText('Password'));
    await signIn(user);
    expect(await screen.findByRole('heading', { name: '3 to cook' })).toBeInTheDocument();
  });

  it('really ends the session on sign out', async () => {
    const { user, store } = start('/cashier');
    await signIn(user);
    await user.click(await screen.findByRole('button', { name: 'Sign out' }));
    expect(await screen.findByRole('heading', { name: 'Start your shift' })).toBeInTheDocument();
    expect(await store.currentUser()).toBeNull();
  });

  it('keeps the crew out of admin', async () => {
    const { user } = start('/admin/products');
    await signIn(user);
    expect(await screen.findByRole('button', { name: 'Send to kitchen' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Admin' })).not.toBeInTheDocument();
  });
});

describe('an order from the counter to the customer', () => {
  it('goes through order, kitchen and pickup', async () => {
    const { user, store } = start('/cashier');
    await signIn(user);
    await user.click(await screen.findByRole('button', { name: 'Lunch & dinner' }));
    await user.click(screen.getByRole('button', { name: /^Add Classic burger/ }));
    await user.click(screen.getByRole('button', { name: /^Add Classic burger/ }));
    await user.click(screen.getByRole('button', { name: /^Add Fries/ }));
    await user.click(screen.getByRole('button', { name: 'Remove Fries' }));

    const panel = within(screen.getByRole('complementary', { name: 'Current order' }));
    expect(panel.getByText('Total').parentElement).toHaveTextContent('$20');
    await user.type(panel.getByLabelText('Order for'), 'Valentina');
    await user.click(panel.getByRole('button', { name: 'Send to kitchen' }));
    expect(await screen.findByText('Valentina’s order is in the kitchen.')).toBeInTheDocument();
    expect(panel.getByLabelText('Order for')).toHaveValue('');

    await goTo(user, 'Kitchen');
    const card = within(ticket('Valentina'));
    expect(card.getByText('Classic burger')).toHaveTextContent('2 Classic burger');
    await user.click(card.getByRole('button', { name: 'Ready' }));
    await waitFor(() => expect(ticket('Valentina')).not.toBeInTheDocument());

    await goTo(user, 'Pickup');
    await user.click(within(ticket('Valentina')).getByRole('button', { name: 'Delivered' }));
    await waitFor(() => expect(ticket('Valentina')).not.toBeInTheDocument());
    expect(screen.getByText('Valentina')).toBeInTheDocument(); // now under "Last handed over"

    let saved;
    store.subscribe('orders', (orders) => { saved = orders.find((o) => o.client === 'Valentina'); });
    expect(saved).toMatchObject({ status: 'delivered', takenBy: 'u2' });
    expect(saved.readyAt).toBeGreaterThanOrEqual(saved.createdAt);
  });

  it('does not send, or lose, an order without a name', async () => {
    const { user, store } = start('/cashier');
    const create = vi.spyOn(store, 'createOrder');
    await signIn(user);
    await user.click(await screen.findByRole('button', { name: 'Lunch & dinner' }));
    await user.click(screen.getByRole('button', { name: /^Add Fries/ }));
    await user.click(screen.getByRole('button', { name: 'Send to kitchen' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Add a name');
    expect(screen.getByLabelText('Order for')).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Remove Fries' })).toBeInTheDocument();
    expect(create).not.toHaveBeenCalled();
  });

  it('keeps the order on screen when sending fails', async () => {
    const store = createDemoStore();
    store.createOrder = () => Promise.reject(new Error('offline'));
    const { user } = start('/cashier', store);
    await signIn(user);
    await user.click(await screen.findByRole('button', { name: 'Lunch & dinner' }));
    await user.click(screen.getByRole('button', { name: /^Add Fries/ }));
    await user.type(screen.getByLabelText('Order for'), 'Ana');
    await user.click(screen.getByRole('button', { name: 'Send to kitchen' }));
    expect(await screen.findByText(/The order was not sent/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remove Fries' })).toBeInTheDocument();
  });

  it('cancels without deleting the record, and can be undone', async () => {
    const { user, store } = start('/kitchen');
    await signIn(user);
    await screen.findByRole('heading', { name: '3 to cook' });
    await user.click(within(ticket('Bruno')).getByRole('button', { name: 'Cancel' }));
    expect(await screen.findByRole('heading', { name: '2 to cook' })).toBeInTheDocument();
    let orders;
    store.subscribe('orders', (list) => { orders = list; });
    expect(orders.find((o) => o.client === 'Bruno').status).toBe('canceled');
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(await screen.findByRole('heading', { name: '3 to cook' })).toBeInTheDocument();
  });

  it('shows in the kitchen an order that another tab sent', async () => {
    const { user } = start('/kitchen');
    await signIn(user);
    await screen.findByRole('heading', { name: '3 to cook' });
    await createDemoStore().createOrder({ client: 'Other tab', items: [{ productId: 'p7', name: 'Fries', price: 5, qty: 1 }] });
    window.dispatchEvent(new StorageEvent('storage', { key: 'burger-queen:demo' }));
    expect(await screen.findByRole('heading', { name: '4 to cook' })).toBeInTheDocument();
  });
});

describe('admin', () => {
  it('adds, edits, deletes and restores a product', async () => {
    const { user } = start('/admin/products');
    await signIn(user, 'admin@demo.test');
    await user.click(await screen.findByRole('button', { name: 'Add product' }));
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Give the product a name');
    await user.type(screen.getByLabelText('Name'), 'Chicken burger');
    await user.type(screen.getByLabelText('Price in dollars'), '12.5');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('$12.50')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Edit Chicken burger' }));
    await user.clear(screen.getByLabelText('Price in dollars'));
    await user.type(screen.getByLabelText('Price in dollars'), '13');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('$13')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Delete Chicken burger' }));
    expect(screen.queryByText('Chicken burger')).not.toBeInTheDocument();
    await user.click(await screen.findByRole('button', { name: 'Undo' }));
    expect(await screen.findByText('Chicken burger')).toBeInTheDocument();
  });

  it('adds a person who can then sign in, and refuses a repeated email', async () => {
    const { user, store } = start('/admin/staff');
    await signIn(user, 'admin@demo.test');
    await user.click(await screen.findByRole('button', { name: 'Add person' }));
    await user.type(screen.getByLabelText('Name'), 'Sam');
    await user.type(screen.getByLabelText('Email'), 'crew@demo.test');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByRole('alert')).toHaveTextContent('already uses that email');
    await user.clear(screen.getByLabelText('Email'));
    await user.type(screen.getByLabelText('Email'), 'sam@demo.test');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('sam@demo.test')).toBeInTheDocument();
    await expect(store.signIn('sam@demo.test', 'demo')).resolves.toMatchObject({ role: 'crew' });
  });
});
