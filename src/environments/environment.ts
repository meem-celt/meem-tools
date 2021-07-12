// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,
  base_url: '',
  host: 'http://localhost:8000/proxy/',
  test_user: {
    'grant_type': 'password',
    'client_id': 'voiro'
  },
  base_url: '',
  firebase: {
    apiKey: "AIzaSyDHUlTJIMI6FbklAzBuIBY9TWA_pI1Q6io",
    authDomain: "phoenix-30fa6.firebaseapp.com",
    databaseURL: "https://phoenix-30fa6.firebaseio.com",
    projectId: "phoenix-30fa6",
    storageBucket: "phoenix-30fa6.appspot.com",
    messagingSenderId: "129485828959",
    appId: "1:129485828959:web:c20d39c442944adcdffcea",
    measurementId: "G-VVT5E4T695"
  },
  hotjar: '2419154', //Hot jar SiteId for Voiro.com
  userPilot: 'NX-6lp37s5' //Userpilot Id for Voiro.com
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/dist/zone-error';  // Included with Angular CLI.
