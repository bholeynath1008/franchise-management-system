import { createSlice, PayloadAction } from '@reduxjs/toolkit';

type Theme = 'dark' | 'light';

const savedTheme = (localStorage.getItem('ff_theme') as Theme) || 'dark';

const themeSlice = createSlice({
  name: 'theme',
  initialState: { theme: savedTheme as Theme },
  reducers: {
    setTheme(state, action: PayloadAction<Theme>) {
      state.theme = action.payload;
      localStorage.setItem('ff_theme', action.payload);
      document.documentElement.classList.toggle('light', action.payload === 'light');
      document.documentElement.classList.toggle('dark', action.payload === 'dark');
    },
    toggleTheme(state) {
      const next: Theme = state.theme === 'dark' ? 'light' : 'dark';
      state.theme = next;
      localStorage.setItem('ff_theme', next);
      document.documentElement.classList.toggle('light', next === 'light');
      document.documentElement.classList.toggle('dark', next === 'dark');
    },
  },
});

export const { setTheme, toggleTheme } = themeSlice.actions;
export default themeSlice.reducer;
export const selectTheme = (state: { theme: { theme: Theme } }) => state.theme.theme;
