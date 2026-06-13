import React, { ReactNode, useCallback, useMemo } from "react";
import { ThemeContext, ThemeContextProps, getThemeColor } from "@src/shared/lib/theme";
import { theme, ColorVariant } from "@src/shared/ui/theme";

export const AppThemeProvider = ({ children }: { children: ReactNode }) => {
	const getColor = useCallback(
		(colorVariant: ColorVariant) => getThemeColor(theme, colorVariant),
		[],
	);

	const contextValue: ThemeContextProps = useMemo(
		() => ({
			theme,
			getColor,
		}),
		[getColor],
	);

	return (
		<ThemeContext.Provider value={contextValue}>
			{children}
		</ThemeContext.Provider>
	);
};
