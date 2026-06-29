import React from "react";
import { TextStyle } from "react-native";

import { useTheme } from "@src/shared/lib/theme";
import { AppTheme } from "@src/shared/ui/theme";

import Text, { TextProps } from "./Text";

export type BodyTextSize = "sm" | "md" | "lg" | "xl";

interface BodyTextProps extends TextProps {
	size: BodyTextSize;
}

const getSizeStyle = (theme: AppTheme, size: BodyTextSize): TextStyle => {
	switch (size) {
		case "sm":
			return {
				fontSize: theme.typography.body.sm.fontSize,
				fontWeight: theme.typography.body.sm.fontWeight,
				fontFamily: theme.typography.body.sm.fontFamily,
			};
		case "md":
			return {
				fontSize: theme.typography.body.md.fontSize,
				fontWeight: theme.typography.body.md.fontWeight,
				fontFamily: theme.typography.body.md.fontFamily,
				lineHeight: theme.typography.body.md.lineHeight,
			};
		case "lg":
			return {
				fontSize: theme.typography.body.lg.fontSize,
				fontWeight: theme.typography.body.lg.fontWeight,
				fontFamily: theme.typography.body.lg.fontFamily,
				lineHeight: theme.typography.body.lg.lineHeight,
			};
		case "xl":
			return {
				fontSize: theme.typography.body.xl.fontSize,
				fontWeight: theme.typography.body.xl.fontWeight,
				fontFamily: theme.typography.body.xl.fontFamily,
			};
	}
};

function BodyText({ size, children, ...props }: BodyTextProps) {
	const { theme } = useTheme();

	return (
		<Text {...props} style={[getSizeStyle(theme, size), props.style]}>
			{children}
		</Text>
	);
}

export default BodyText;
