import { createSlice } from '@reduxjs/toolkit';

const EMPTY_CART = { cartItems: [], shippingAddress: {}, paymentMethod: 'PayPal' };

const addDecimals = (num) => (Math.round(num * 100) / 100).toFixed(2);

/** Derived prices always come from the items, never from stored values. */
const priceFields = (cartItems) => {
    const itemsPrice = cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);
    const shippingPrice = cartItems.length && itemsPrice > 100 ? 0 : 10;
    const taxPrice = 0.15 * itemsPrice;
    return {
        itemsPrice: addDecimals(itemsPrice),
        shippingPrice: addDecimals(cartItems.length ? shippingPrice : 0),
        taxPrice: addDecimals(taxPrice),
        totalPrice: addDecimals(itemsPrice + (cartItems.length ? shippingPrice : 0) + taxPrice),
    };
};

const loadCart = () => {
    try {
        const saved = localStorage.getItem('cart');
        if (!saved) return EMPTY_CART;
        const parsed = JSON.parse(saved);
        const cartItems = Array.isArray(parsed.cartItems) ? parsed.cartItems : [];
        return { ...EMPTY_CART, ...parsed, cartItems, ...priceFields(cartItems) };
    } catch {
        return EMPTY_CART;
    }
};

/** One place recalculates every derived price so removals and clears stay correct. */
const recalculate = (state) => {
    Object.assign(state, priceFields(state.cartItems));
    localStorage.setItem('cart', JSON.stringify(state));
};

const cartSlice = createSlice({
    name: 'cart',
    initialState: loadCart(),
    reducers: {
        addToCart: (state, action) => {
            const item = action.payload;
            const existItem = state.cartItems.find((x) => x._id === item._id);

            if (existItem) {
                state.cartItems = state.cartItems.map((x) =>
                    x._id === existItem._id ? item : x
                );
            } else {
                state.cartItems = [...state.cartItems, item];
            }
            recalculate(state);
        },
        removeFromCart: (state, action) => {
            state.cartItems = state.cartItems.filter((x) => x._id !== action.payload);
            recalculate(state);
        },
        saveShippingAddress: (state, action) => {
            state.shippingAddress = action.payload;
            localStorage.setItem('cart', JSON.stringify(state));
        },
        savePaymentMethod: (state, action) => {
            state.paymentMethod = action.payload;
            localStorage.setItem('cart', JSON.stringify(state));
        },
        clearCartItems: (state) => {
            state.cartItems = [];
            recalculate(state);
        },
    },
});

export const {
    addToCart,
    removeFromCart,
    saveShippingAddress,
    savePaymentMethod,
    clearCartItems,
} = cartSlice.actions;

export default cartSlice.reducer;
