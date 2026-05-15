module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      [
        'module-resolver',
        {
          root: ['./'],
          alias: {
            '@': './src',
            '@components': './src/components',
            '@features': './src/features',
            '@navigation': './src/navigation',
            '@screens': './src/screens',
            '@store': './src/store',
            '@services': './src/services',
            '@theme': './src/theme',
            '@hooks': './src/hooks',
            '@types': './src/types',
            '@lib': './src/lib',
            '@utils': './src/utils',
            '@constants': './src/constants',
            '@i18n': './src/i18n',
          },
          extensions: ['.ts', '.tsx', '.js', '.jsx', '.json'],
        },
      ],
      'react-native-worklets/plugin',
    ],
  };
};
