import { moderateScale } from "@src/shared/lib/ui-scaling";

import { noto } from "./fonts";
import { AppTheme } from "./types";

export const theme: AppTheme = {
	mode: "dark",
	typography: {
		title: {
			xl: {
				fontFamily: noto.serifSemiBold,
				fontSize: moderateScale(28, 0.3),
				letterSpacing: 0,
				lineHeight: moderateScale(30, 0.3),
			},
			lg: {
				fontFamily: noto.serifSemiBold,
				fontSize: moderateScale(24, 0.3),
				letterSpacing: 0,
				lineHeight: moderateScale(30, 0.3),
			},
			md: {
				fontFamily: noto.serifSemiBold,
				fontSize: moderateScale(20, 0.3),
				letterSpacing: 0,
				lineHeight: moderateScale(30, 0.3),
			},
			sm: {
				fontFamily: noto.serifSemiBold,
				fontSize: moderateScale(18, 0.3),
				letterSpacing: 0.15,
				lineHeight: moderateScale(24, 0.3),
			},
		},
		body: {
			xl: {
				fontFamily: noto.sansRegular,
				fontSize: moderateScale(14, 0.3),
				letterSpacing: 0,
				lineHeight: moderateScale(18, 0.3),
			},
			lg: {
				fontFamily: noto.sansRegular,
				fontSize: moderateScale(14, 0.3),
				letterSpacing: 0,
				lineHeight: moderateScale(18, 0.3),
			},
			md: {
				fontFamily: noto.sansRegular,
				fontSize: moderateScale(12, 0.3),
				letterSpacing: 0,
				lineHeight: moderateScale(15, 0.3),
			},
			sm: {
				fontFamily: noto.sansRegular,
				fontSize: moderateScale(12, 0.3),
				letterSpacing: 0,
				lineHeight: moderateScale(15, 0.3),
			},
		},
		label: {
			xl: {
				fontFamily: noto.sansMedium,
				fontSize: moderateScale(16, 0.3),
				letterSpacing: 0,
				lineHeight: moderateScale(24, 0.3),
			},
			lg: {
				fontFamily: noto.sansMedium,
				fontSize: moderateScale(16, 0.3),
				letterSpacing: 0,
				lineHeight: moderateScale(24, 0.3),
			},
			md: {
				fontFamily: noto.sansMedium,
				fontSize: moderateScale(16, 0.3),
				letterSpacing: 0,
				lineHeight: moderateScale(24, 0.3),
			},
			sm: {
				fontFamily: noto.sansMedium,
				fontSize: moderateScale(15, 0.3),
				letterSpacing: 0,
				lineHeight: moderateScale(18, 0.3),
			},
			xs: {
				fontFamily: noto.sansMedium,
				fontSize: moderateScale(14, 0.3),
				letterSpacing: 0,
				lineHeight: moderateScale(18, 0.3),
			},
		},
	},
	colors: {
		primary: "#E8632C", // Primary Accent
		onPrimary: "#FFFFFF",
		secondary: "#D9A24B", // Secondary Accent
		onSecondary: "#FFFFFF",
		text: {
			active: "#F2EBE1", // Primary Text
		},
		surface: "#17140F", // Background
		onSurface: "#F2EBE1", // Primary Text
		onSurfaceVariant: "#ADA59A", // Secondary Text
		outline: "#34302A", // Border
		surfaceContainer: {
			lowest: "#17140F", // Background
			low: "#17140F",
			medium: "#241F19", // Card
			high: "#241F19",
			highest: "#34302A", // Border mapped as highest surface container
		},
	},
	elevation: {
		level1: 1,
		level2: 3,
		level3: 6,
		level4: 8,
		level5: 12,
	},
	shapes: {
		corner: {
			none: 0,
			xs: 4,
			sm: 6,
			md: 12,
			lg: 16,
			xl: 20,
			xxl: 40,
			full: 9999,
		},
	},
};
