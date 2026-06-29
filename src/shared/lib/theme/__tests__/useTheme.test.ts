import { act, renderHook } from "@testing-library/react-native";

import { renderHookWithThemeProvider } from "@src/shared/testing";

import useTheme from "../useTheme";

describe("useTheme", () => {
	describe("Error handling", () => {
		it("should throw error when used outside ThemeProvider", () => {
			expect(() => renderHook(() => useTheme())).toThrow(
				"useTheme must be used within a ThemeProvider",
			);
		});
	});

	describe("Basic functionality", () => {
		it("should return theme context when used within ThemeProvider", () => {
			const { result } = renderHookWithThemeProvider(() => useTheme());

			expect(result.current).toBeDefined();
			expect(result.current.theme).toBeDefined();
			expect(result.current.setTheme).toBeDefined();
			expect(result.current.getColor).toBeDefined();
			expect(typeof result.current.setTheme).toBe("function");
			expect(typeof result.current.getColor).toBe("function");
			expect(result.current.theme).toHaveProperty("mode");
			expect(result.current.theme).toHaveProperty("typography");
			expect(result.current.theme).toHaveProperty("colors");
			expect(result.current.theme).toHaveProperty("elevation");
			expect(result.current.theme).toHaveProperty("shapes");
		});
	});

	describe("Theme Property Validation", () => {
		it("should have theme mode as either 'light' or 'dark'", () => {
			const { result } = renderHookWithThemeProvider(() => useTheme());

			expect(["light", "dark"]).toContain(result.current.theme.mode);
		});

		it("should have typography object with correct nested structure", () => {
			const { result } = renderHookWithThemeProvider(() => useTheme());

			expect(result.current.theme.typography).toHaveProperty("title");
			expect(result.current.theme.typography.title).toHaveProperty("xl");
			expect(result.current.theme.typography.title).toHaveProperty("lg");
			expect(result.current.theme.typography.title).toHaveProperty("md");
			expect(result.current.theme.typography.title).toHaveProperty("sm");

			expect(result.current.theme.typography).toHaveProperty("body");
			expect(result.current.theme.typography.body).toHaveProperty("xl");
			expect(result.current.theme.typography.body).toHaveProperty("lg");
			expect(result.current.theme.typography.body).toHaveProperty("md");
			expect(result.current.theme.typography.body).toHaveProperty("sm");

			expect(result.current.theme.typography).toHaveProperty("label");
			expect(result.current.theme.typography.label).toHaveProperty("xl");
			expect(result.current.theme.typography.label).toHaveProperty("lg");
			expect(result.current.theme.typography.label).toHaveProperty("md");
			expect(result.current.theme.typography.label).toHaveProperty("sm");
			expect(result.current.theme.typography.label).toHaveProperty("xs");
		});
	});

	describe("Colors Structure Validation", () => {
		it("should have primary color properties as strings", () => {
			const { result } = renderHookWithThemeProvider(() => useTheme());

			expect(typeof result.current.theme.colors.primary).toBe("string");
			expect(typeof result.current.theme.colors.onPrimary).toBe("string");
			expect(typeof result.current.theme.colors.secondary).toBe("string");
			expect(typeof result.current.theme.colors.onSecondary).toBe(
				"string",
			);
		});

		it("should have surface color properties as strings", () => {
			const { result } = renderHookWithThemeProvider(() => useTheme());

			expect(typeof result.current.theme.colors.surface).toBe("string");
			expect(typeof result.current.theme.colors.onSurface).toBe("string");
			expect(typeof result.current.theme.colors.onSurfaceVariant).toBe(
				"string",
			);
		});

		it("should have text and outline properties correctly structured", () => {
			const { result } = renderHookWithThemeProvider(() => useTheme());

			expect(typeof result.current.theme.colors.text.active).toBe(
				"string",
			);
			expect(typeof result.current.theme.colors.outline).toBe("string");
		});

		it("should have surface container with all required levels", () => {
			const { result } = renderHookWithThemeProvider(() => useTheme());

			expect(result.current.theme.colors.surfaceContainer).toHaveProperty(
				"lowest",
			);
			expect(result.current.theme.colors.surfaceContainer).toHaveProperty(
				"low",
			);
			expect(result.current.theme.colors.surfaceContainer).toHaveProperty(
				"medium",
			);
			expect(result.current.theme.colors.surfaceContainer).toHaveProperty(
				"high",
			);
			expect(result.current.theme.colors.surfaceContainer).toHaveProperty(
				"highest",
			);
		});
	});

	describe("getColor Function Tests", () => {
		it("should return primary colors correctly", () => {
			const { result } = renderHookWithThemeProvider(() => useTheme());

			expect(result.current.getColor("primary")).toBe(
				result.current.theme.colors.primary,
			);
			expect(result.current.getColor("onPrimary")).toBe(
				result.current.theme.colors.onPrimary,
			);
		});

		it("should return secondary colors correctly", () => {
			const { result } = renderHookWithThemeProvider(() => useTheme());

			expect(result.current.getColor("secondary")).toBe(
				result.current.theme.colors.secondary,
			);
			expect(result.current.getColor("onSecondary")).toBe(
				result.current.theme.colors.onSecondary,
			);
		});

		it("should return surface colors correctly", () => {
			const { result } = renderHookWithThemeProvider(() => useTheme());

			expect(result.current.getColor("surface")).toBe(
				result.current.theme.colors.surface,
			);
			expect(result.current.getColor("onSurface")).toBe(
				result.current.theme.colors.onSurface,
			);
			expect(result.current.getColor("onSurfaceVariant")).toBe(
				result.current.theme.colors.onSurfaceVariant,
			);
		});

		it("should return primary color for unknown variants", () => {
			const { result } = renderHookWithThemeProvider(() => useTheme());

			expect(result.current.getColor("text")).toBe(
				result.current.theme.colors.primary,
			);
		});
	});

	describe("setTheme Function Tests", () => {
		it("should update the theme when setTheme is called", () => {
			const { result } = renderHookWithThemeProvider(() => useTheme());

			const newTheme = { ...result.current.theme, mode: "dark" as const };
			act(() => {
				result.current.setTheme(newTheme);
			});
			expect(result.current.theme.mode).toBe("dark");
		});

		it("should update getColor function with theme change", () => {
			const { result } = renderHookWithThemeProvider(() => useTheme());

			const newTheme = {
				...result.current.theme,
				colors: { ...result.current.theme.colors, primary: "#FF0000" },
			};
			act(() => {
				result.current.setTheme(newTheme);
			});
			expect(result.current.getColor("primary")).toBe("#FF0000");
		});
	});
});
