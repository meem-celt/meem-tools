// Give the service worker access to Firebase Messaging.
// Note that you can only use Firebase Messaging here, other Firebase libraries

// are not available in the service worker.
importScripts('https://www.gstatic.com/firebasejs/7.6.0/firebase-app.js');
importScripts('https://www.gstatic.com/firebasejs/7.6.0/firebase-messaging.js');

// Initialize the Firebase app in the service worker by passing in the
// messagingSenderId.
firebase.initializeApp({
  apiKey: "AIzaSyDHUlTJIMI6FbklAzBuIBY9TWA_pI1Q6io",
  authDomain: "phoenix-30fa6.firebaseapp.com",
  databaseURL: "https://phoenix-30fa6.firebaseio.com",
  projectId: "phoenix-30fa6",
  storageBucket: "phoenix-30fa6.appspot.com",
  messagingSenderId: "129485828959",
  appId: "1:129485828959:web:c20d39c442944adcdffcea",
  measurementId: "G-VVT5E4T695"
});

// Retrieve an instance of Firebase Messaging so that it can handle background
// messages.
const messaging = firebase.messaging();

messaging.setBackgroundMessageHandler(function (payload) {

  console.log('[firebase-messaging-sw.js] Received background message ', payload);
  // Customize notification here
  var notificationTitle = payload.data.title; //or payload.notification or whatever your payload is
  var notificationOptions = {
    body: payload.data.body,
    icon: payload.data.icon,
    data: { url: payload.data.click_action }, //the url which we gonna use later
    actions: [{ action: "open_url", title: "Read Now" }]
  };

  return self.registration.showNotification(notificationTitle,
    notificationOptions);
});

self.addEventListener('notificationclick', function (event) {
  url = 'http://127.0.0.1:4200/core/leadSummary?notification=report';
  console.log(event);
  event.waitUntil(
    clients.matchAll({ type: 'window' }).then(windowClients => {
      // Check if there is already a window/tab open with the target URL
      console.log(windowClients);
      for (var i = 0; i < windowClients.length; i++) {
        var client = windowClients[i];
        // If so, just focus it.
        console.log(client.url);
        if (client.url === url && 'focus' in client) {
          return client.focus();
        }
      }
      // If not, then open the target URL in a new window/tab.
      if (clients.openWindow) {
        return clients.openWindow(url);
      }
    })
  );
});


//   switch (event.action) {
//     case 'open_url':
//       // clients.openWindow(event.notification.data.url); //which we got from above
//       clients.openWindow("http://127.0.0.1:4200/core/leadSummary?notification=report"); //which we got from above
//       break;
//     case 'any_other_action':
//       clients.openWindow("https://www.example.com");
//       break;
//   }
// }
//   , false);