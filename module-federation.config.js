// const { shareAll, withModuleFederationPlugin } = require('@nx/angular/module-federation');
// const { shareAll, withModuleFederationPlugin } = require('@angular-architects/module-federation/webpack');
// module.exports = {
//   name: 'mfe1',
//   filename: 'remoteEntry.js',
//   exposes: {
//     './Module': './src/app/app.module.ts',
//   },
//   shared: {
//     ...shareAll({ singleton: true, strictVersion: false, requiredVersion: 'auto' }),
//   },
// };


// const { shareAll, withModuleFederationPlugin } = require('@angular-architects/module-federation/webpack');
// const { shareAll, withModuleFederationPlugin } = require('@nx/angular/module-federation');

// module.exports = withModuleFederationPlugin({

//   name: 'mfe1',

//   exposes: {
//     './Module': './projects/mfe1/src/app/flights/flights.module.ts',
//   },

//   shared: {
//     ...shareAll({ singleton: true, strictVersion: true, requiredVersion: 'auto' }),
//   },

// });



// const { shareAll, withModuleFederationPlugin } = require('@angular-architects/module-federation/webpack');

// module.exports = withModuleFederationPlugin({

//   name: 'mfe-survey',
//   filename: 'remoteEntry.js',
//   exposes: {
//     './Module': '././libs/survey/src/lib/survey.module.ts',
//   },

//   shared: {
//     ...shareAll({ singleton: true, strictVersion: true, requiredVersion: 'auto' }),
//   },

// });
