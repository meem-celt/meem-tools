function eraseCookie(name) {   
    document.cookie = name +'=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
}

function removeCookie() {
    var cookies = ['sessionid', 'csrftoken'];
    cookies = [];
    cookies.forEach((name) => {
        eraseCookie(name);
    });
}