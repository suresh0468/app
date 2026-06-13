import { Platform } from "react-native";

const platformFonts = Platform.select({
	ios: () => require("./ios"),
	android: () => require("./android"),
	default: () => require("./ios"),
})();

export const { noto } = platformFonts;
