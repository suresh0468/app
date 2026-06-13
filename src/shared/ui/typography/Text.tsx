import React, { ReactNode } from "react";
import { Text as RNText, TextProps as RNTextProps } from "react-native";

import { useTheme } from "@src/shared/lib/theme";
import { ColorVariant } from "@src/shared/ui/theme";

export interface TextProps extends RNTextProps {
	children: ReactNode;
	colorVariant: ColorVariant;
}

function Text({
	children,
	style,
	colorVariant = "surface",
	...props
}: TextProps) {
	const { getColor } = useTheme();

	return (
		<RNText {...props} style={[{ color: getColor(colorVariant) }, style]}>
			{children}
		</RNText>
	);
}

export default Text;
