import { createContext } from "react";

import {
	AppTheme,
	ColorVariant,
} from "@src/shared/ui/theme";

export interface ThemeContextProps {
	theme: AppTheme;
	getColor: (colorVariant: ColorVariant) => string;
}

export const ThemeContext = createContext<ThemeContextProps | null>(null);
