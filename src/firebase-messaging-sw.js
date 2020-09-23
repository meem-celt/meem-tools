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
  var notificationTitle = payload.data.customTitle; //payload.data.title; //or payload.notification or whatever your payload is
  var notificationOptions = {
    body: payload.data.message,
    icon: "https://firebasestorage.googleapis.com/v0/b/fcm-on-web.appspot.com/o/icons8-notification-96(1).png",
    data: payload.data, //the url which we gonna use later
  };

  return self.registration.showNotification(notificationTitle,
    notificationOptions);
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  var url = event.target.location.origin + '/';
  var data = event.notification.data;
  if (data && data.content_type) {
    if (data.content_type === 'reportjob') {
      url += 'core/leadSummary?'
    }
    url += 'notificationType='.concat(data.content_type);
  }
  if (data && data.notification_id) {
    url += '&notificationId='.concat(data.notification_id);
  }
  if (data && data['objId']) {
    url += '&objId='.concat(data.objId);
  }
  event.waitUntil(
    clients.matchAll({ type: 'window' }).then(windowClients => {
      // Check if there is already a window/tab open with the target URL
      for (var i = 0; i < windowClients.length; i++) {
        var client = windowClients[i];
        // If so, just focus it.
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