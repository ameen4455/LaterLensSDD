import { defineConfig } from '@vscode/test-cli';

export default defineConfig({
	version: "1.114.0",
	files: 'out/tests/integration/**/*.test.js',
});
