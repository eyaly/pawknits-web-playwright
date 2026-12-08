// Demo checkout data for the PawKnits website. No real payment is made.

export type Card = { number: string; expiry: string; cvv: string };

export const APPROVED_CARD: Card = { number: '4242 4242 4242 4242', expiry: '12/29', cvv: '123' };

export const DECLINED_CARD: Card = { number: '4000 0000 0000 0002', expiry: '12/29', cvv: '123' };

export const SHIPPING = { name: 'Test Dog', address: '1 Bark Street, Dogtown' };
