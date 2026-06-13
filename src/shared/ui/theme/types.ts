// types.ts

export type FontWeight =
	| "100"
	| "200"
	| "300"
	| "400"
	| "500"
	| "600"
	| "700"
	| "800"
	| "900";
export type ColorVariant =
	| "surface"
	| "primary"
	| "secondary"
	| "text"
	| "onPrimary"
	| "onSecondary"
	| "onSurface"
	| "onSurfaceVariant"
	| "surfaceContainer"
	| "surfaceContainerLowest"
	| "surfaceContainerLow"
	| "surfaceContainerMedium"
	| "surfaceContainerHigh"
	| "surfaceContainerHighest";
export type TypographyStyle = {
	fontFamily: string;
	fontWeight?: FontWeight;
	fontSize: number;
	letterSpacing: number;
	lineHeight: number;
};

export interface AppTheme {
	mode: "light" | "dark";
	typography: {
		title: {
			xl: TypographyStyle;
			lg: TypographyStyle;
			md: TypographyStyle;
			sm: TypographyStyle;
		};
		body: {
			xl: TypographyStyle;
			lg: TypographyStyle;
			md: TypographyStyle;
			sm: TypographyStyle;
		};
		label: {
			xl: TypographyStyle;
			lg: TypographyStyle;
			md: TypographyStyle;
			sm: TypographyStyle;
			xs: TypographyStyle;
		};
	};
	colors: {
		primary: string;
		onPrimary: string;
		secondary: string;
		onSecondary: string;
		text: {
			active: string;
		};
		surface: string;
		onSurface: string;
		onSurfaceVariant: string;
		surfaceContainer: {
			lowest: string;
			low: string;
			medium: string;
			high: string;
			highest: string;
		};
		outline: string;
	};
	elevation: {
		level1: number;
		level2: number;
		level3: number;
		level4: number;
		level5: number;
	};
	shapes: {
		corner: {
			none: number;
			xs: number;
			sm: number;
			md: number;
			lg: number;
			xl: number;
			xxl: number;
			full: number;
		};
	};
}
