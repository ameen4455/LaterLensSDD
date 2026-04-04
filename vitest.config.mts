import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
	resolve: {
		alias: {
			vscode: fileURLToPath(new URL("./tests/unit/vscode.mock.ts", import.meta.url)),
		},
	},
	test: {
		include: ["tests/unit/**/*.test.ts"],
		environment: "node",
		globals: true,
	},
});
