// Give the service worker access to Firebase Messaging.
// Note that you can only use Firebase Messaging here, other Firebase libraries

// are not available in the service worker.
importScripts('https://www.gstatic.com/firebasejs/7.21.0/firebase-app.js');
importScripts('https://www.gstatic.com/firebasejs/7.21.0/firebase-messaging.js');

// Initialize the Firebase app in the service worker by passing in the
// messagingSenderId.
firebase.initializeApp({
  apiKey: "AIzaSyDLpoByLWVjKujKdT8wN7pPsFGsu3ovf2I",
  authDomain: "voirophoenix-e6030.firebaseapp.com",
  projectId: "voirophoenix-e6030",
  storageBucket: "voirophoenix-e6030.appspot.com",
  messagingSenderId: "766538474685",
  appId: "1:766538474685:web:63d57326c7564ae49ec3d4",
  measurementId: "G-EFZZ9WH4GQ"
});

// Retrieve an instance of Firebase Messaging so that it can handle background
// messages.
const messaging = firebase.messaging();

messaging.onBackgroundMessage(function (payload) {
  // Customize notification here
  if (payload.title) {
    var notificationTitle = payload.data.customTitle;
    var notificationOptions = {
      body: payload.data.message,
      icon: "https://firebasestorage.googleapis.com/v0/b/fcm-on-web.appspot.com/o/icons8-notification-96(1).png",
      data: payload.data, 
    };
  
    return self.registration.showNotification(notificationTitle,
      notificationOptions);
  }
});

self.addEventListener('notificationclick', function (event) {
  console.log(event, 'abcd');
  event.notification.close();
  var url = event.target.location.origin + '/';
  var data = event.notification.data;
  if (data && data.content_type) {
    if (data.content_type === 'reportjob') {
      url += 'phoenix/core?'
    }
    if (data.content_type === '')
    url += 'notificationType='.concat(data.content_type);
  }
  if (data && data.type) {
    switch (data.type) {
      case 'campaignStatusNotification':
        url += `phoenix/core/campaignDetail/${data.id}`;
    }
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