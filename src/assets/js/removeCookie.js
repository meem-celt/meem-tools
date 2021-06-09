function eraseCookie(name) {   
    document.cookie = name +'=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
}

function removeCookie() {
    var cookies = ['sessionid', 'csrftoken'];
    console.log(document.cookie);
    cookies.forEach((name) => {
        eraseCookie(name);
    });
    console.log(document.cookie);
}