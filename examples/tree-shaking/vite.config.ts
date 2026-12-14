import {defineConfig} from 'vite-plus';

export default defineConfig({
  run: {
    tasks: {
      // Type-checks, then bundles the example the way a consumer would, against
      // this package's built `dist/`: for production, then for development.
      // (`dist/dev` comes second because building `dist` empties it.)
      build: {
        command: [
          'tsc --noEmit',
          'vp build',
          'NODE_ENV=development vp build --mode development --outDir dist/dev',
        ],
        dependsOn: [{task: 'build', from: 'dependencies'}],
      },
    },
  },
  build: {
    minify: 'terser',
    terserOptions: {
      mangle: false,
      compress: {
        // Note: It seems like Terser needs 2 passes to remove unused functions.
        passes: 2,
      },
    },
    lib: {
      formats: ['es'],
      entry: ['./src/main.ts'],
    },
  },
});
