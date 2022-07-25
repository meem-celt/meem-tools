// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,
  host: 'https://dstv-dev-staging.voiro.com/',
  test_user: {
    'grant_type': 'password',
    'client_id': 'voiro'
  },
  base_url: '',
  firebase: {
    apiKey: "AIzaSyDLpoByLWVjKujKdT8wN7pPsFGsu3ovf2I",
    authDomain: "voirophoenix-e6030.firebaseapp.com",
    projectId: "voirophoenix-e6030",
    storageBucket: "voirophoenix-e6030.appspot.com",
    messagingSenderId: "766538474685",
    appId: "1:766538474685:web:63d57326c7564ae49ec3d4",
    measurementId: "G-EFZZ9WH4GQ"
  },
  cache: false,
  mixpanelToken: '575d7cb26081c6808df78d9872988b50'
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
