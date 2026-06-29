import { AppTheme, ColorVariant } from "@src/shared/ui/theme";

export const getThemeColor = (theme: AppTheme, colorVariant: ColorVariant) => {
	switch (colorVariant) {
		case "surface":
			return theme.colors.surface;
		case "onSurface":
			return theme.colors.onSurface;
		case "onSurfaceVariant":
			return theme.colors.onSurfaceVariant;
		case "primary":
			return theme.colors.primary;
		case "onPrimary":
			return theme.colors.onPrimary;
		case "secondary":
			return theme.colors.secondary;
		case "onSecondary":
			return theme.colors.onSecondary;
		default:
			return theme.colors.primary;
	}
};
