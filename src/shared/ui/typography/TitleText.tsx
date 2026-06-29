import React from "react";

import { useTheme } from "@src/shared/lib/theme";
import { moderateScale } from "@src/shared/lib/ui-scaling";
import { AppTheme } from "@src/shared/ui/theme";

import Text, { TextProps } from "./Text";

export type TitleTextSize = "sm" | "md" | "lg" | "xl";

interface TitleTextProps extends TextProps {
	size: TitleTextSize;
}

const getSizeStyle = (theme: AppTheme, size: TitleTextSize) => {
	switch (size) {
		case "sm":
			return {
				fontSize: moderateScale(
					theme.typography.title.sm.fontSize,
					0.3,
				),
				fontFamily: theme.typography.title.sm.fontFamily,
				lineHeight: moderateScale(
					theme.typography.title.sm.lineHeight,
					0.3,
				),
			};
		case "md":
			return {
				fontSize: moderateScale(
					theme.typography.title.md.fontSize,
					0.3,
				),
				fontFamily: theme.typography.title.md.fontFamily,
				lineHeight: moderateScale(
					theme.typography.title.md.lineHeight,
					0.3,
				),
			};
		case "lg":
			return {
				fontSize: moderateScale(
					theme.typography.title.lg.fontSize,
					0.3,
				),
				fontFamily: theme.typography.title.lg.fontFamily,
				lineHeight: moderateScale(
					theme.typography.title.lg.lineHeight,
					0.3,
				),
			};
		case "xl":
			return {
				fontSize: moderateScale(
					theme.typography.title.xl.fontSize,
					0.3,
				),
				fontFamily: theme.typography.title.xl.fontFamily,
				lineHeight: moderateScale(
					theme.typography.title.xl.lineHeight,
					0.3,
				),
			};
	}
};

function TitleText({ size, children, ...props }: TitleTextProps) {
	const { theme } = useTheme();

	return (
		<Text {...props} style={[getSizeStyle(theme, size), props.style]}>
			{children}
		</Text>
	);
}

export default TitleText;
