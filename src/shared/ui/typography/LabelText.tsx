import React from "react";

import { useTheme } from "@src/shared/lib/theme";
import { AppTheme } from "@src/shared/ui/theme";

import Text, { TextProps } from "./Text";

export type LabelTextSize = "xs" | "sm" | "md" | "lg" | "xl";

interface LabelTextProps extends TextProps {
	size: LabelTextSize;
}

const getSizeStyle = (theme: AppTheme, size: LabelTextSize) => {
	switch (size) {
		case "xs":
			return {
				fontSize: theme.typography.label.xs.fontSize,
				fontFamily: theme.typography.label.xs.fontFamily,
				lineHeight: theme.typography.label.xs.lineHeight,
			};
		case "sm":
			return {
				fontSize: theme.typography.label.sm.fontSize,
				fontFamily: theme.typography.label.sm.fontFamily,
				lineHeight: theme.typography.label.sm.lineHeight,
			};
		case "md":
			return {
				fontSize: theme.typography.label.md.fontSize,
				fontFamily: theme.typography.label.md.fontFamily,
				lineHeight: theme.typography.label.md.lineHeight,
			};
		case "lg":
			return {
				fontSize: theme.typography.label.lg.fontSize,
				fontFamily: theme.typography.label.lg.fontFamily,
				lineHeight: theme.typography.label.lg.lineHeight,
			};
		case "xl":
			return {
				fontSize: theme.typography.label.xl.fontSize,
				fontFamily: theme.typography.label.xl.fontFamily,
				lineHeight: theme.typography.label.xl.lineHeight,
			};
	}
};

function LabelText({ size, children, ...props }: LabelTextProps) {
	const { theme } = useTheme();

	return (
		<Text {...props} style={[getSizeStyle(theme, size), props.style]}>
			{children}
		</Text>
	);
}

export default LabelText;
