import { createSlice } from '@reduxjs/toolkit';

const stored = (() => {
    try {
        const parsed = JSON.parse(localStorage.getItem('wishlist') || '[]');
        return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
    } catch {
        return [];
    }
})();

const wishlistSlice = createSlice({
    name: 'wishlist',
    initialState: { ids: stored },
    reducers: {
        toggleWishlist: (state, action) => {
            const id = action.payload;
            state.ids = state.ids.includes(id)
                ? state.ids.filter((item) => item !== id)
                : [...state.ids, id];
            localStorage.setItem('wishlist', JSON.stringify(state.ids));
        },
        clearWishlist: (state) => {
            state.ids = [];
            localStorage.setItem('wishlist', JSON.stringify(state.ids));
        },
    },
});

export const { toggleWishlist, clearWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;
