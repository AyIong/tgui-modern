import { pluginReact } from '@rsbuild/plugin-react';
import { RsdoctorRspackPlugin } from '@rsdoctor/core';
import { defineConfig } from '@rslib/core';

export default defineConfig({
	lib: [
		{
			bundle: false,
			dts: {
				build: true,
			},
		},
	],
	output: {
		target: 'web',
		legalComments: 'none',
		minify: true,
	},
	plugins: [pluginReact({ reactCompiler: false })],
	tools: {
		rspack: {
			plugins: [process.env.RSDOCTOR === 'true' && new RsdoctorRspackPlugin()],
		},
	},
	source: {
		entry: {
			index: ['./lib/**/*.{ts,tsx}', '!./lib/**/*.test.{ts,tsx}', '!./lib/**/*.stories.{ts,tsx}'],
		},
		tsconfigPath: './tsconfig.build.json',
	},
});
