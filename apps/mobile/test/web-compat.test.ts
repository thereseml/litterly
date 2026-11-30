import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';

const require = createRequire(resolve(process.cwd(), 'package.json'));
const cssRoot = dirname(require.resolve('react-native-css/package.json')) as string;
const babel = require('@babel/core') as { transformSync: (source: string, options: object) => { code?: string } | null };
const rewritePlugin = require(join(cssRoot, 'dist/commonjs/babel/import-plugin.js')).default;

function transformFrom(filename: string, source: string) {
  return babel.transformSync(source, { filename, configFile: false, babelrc: false, plugins: [rewritePlugin] })?.code ?? '';
}

test('Babel leaves React Native Web internal relative imports unchanged', () => {
  const scrollView = transformFrom(
    '/fixture/node_modules/react-native-web/dist/modules/ScrollView/index.js',
    'import { View } from "../View";',
  );
  const animatedList = transformFrom(
    '/fixture/node_modules/react-native-web/dist/vendor/react-native/Animated/components/AnimatedFlatList.js',
    'import FlatList from "../../../../exports/FlatList";',
  );

  assert.match(scrollView, /from ["']\.\.\/View["']/);
  assert.ok(animatedList.includes('"../../../../exports/FlatList"'));
});

test('Babel still rewrites application React Native imports', () => {
  const code = transformFrom('/fixture/apps/mobile/src/app/index.tsx', 'import { View } from "react-native";');
  assert.match(code, /react-native-css\/components\/View/);
});

test('web Metro resolver leaves React Native Web origins raw but wraps app imports', () => {
  const { withReactNativeCSS } = require('react-native-css/metro') as {
    withReactNativeCSS: (config: object, options: object) => { resolver: { resolveRequest: (context: object, name: string, platform: string) => unknown } };
  };
  const config = withReactNativeCSS({ resolver: {} }, { globalClassNamePolyfill: true, disableTypeScriptGeneration: true });
  const calls: string[] = [];
  const context = (originModulePath: string) => ({
    originModulePath,
    resolveRequest: (_context: object, name: string) => {
      calls.push(name);
      return { type: 'sourceFile', filePath: name === 'react-native-css/components/View'
        ? '/fixture/node_modules/react-native-css/components/View.js'
        : '/fixture/node_modules/react-native-web/dist/exports/View/index.js' };
    },
  });

  const internal = config.resolver.resolveRequest(
    context('/fixture/node_modules/react-native-web/dist/index.js'),
    './exports/View',
    'web',
  );
  assert.deepEqual(calls, ['./exports/View']);
  assert.deepEqual(internal, { type: 'sourceFile', filePath: '/fixture/node_modules/react-native-web/dist/exports/View/index.js' });

  calls.length = 0;
  const application = config.resolver.resolveRequest(context('/fixture/apps/mobile/src/app/index.tsx'), 'react-native-web/dist/exports/View', 'web');
  assert.deepEqual(calls, ['react-native-web/dist/exports/View', 'react-native-css/components/View']);
  assert.deepEqual(application, { type: 'sourceFile', filePath: '/fixture/node_modules/react-native-css/components/View.js' });
});
