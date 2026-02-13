const { shareAll, withModuleFederationPlugin } = require('@angular-architects/module-federation/webpack');

module.exports = withModuleFederationPlugin({

    name: 'mfe-survey',
    filename: 'remoteEntry.js',

    exposes: {
        './Module': '././libs/survey/src/lib/survey.module.ts',
        './GuardSurveyModule': './libs/guard-survey/src/lib/guard-opening-survey/guard-opening-survey.component.ts',
    },

    shared: {
        ...shareAll({ singleton: true, strictVersion: false, requiredVersion: 'auto' }),
    },
});