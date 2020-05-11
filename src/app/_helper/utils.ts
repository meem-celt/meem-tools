export class Utility {
    static validURL(str) {
        const pattern = new RegExp('^(https?:\\/\\/)?'+ // protocol
          '((([a-z\\d]([a-z\\d-]*[a-z\\d])*)\\.)+[a-z]{2,}|'+ // domain name
          '((\\d{1,3}\\.){3}\\d{1,3}))'+ // OR ip (v4) address
          '(\\:\\d+)?(\\/[-a-z\\d%_.~+]*)*'+ // port and path
          '(\\?[;&a-z\\d%_.~+=-]*)?'+ // query string
          '(\\#[-a-z\\d_]*)?$','i'); // fragment locator
        return !!pattern.test(str);
    }

    static getRandomColor() {
        let colors = ['#FF5252', '#FF9800', '#FCD740',
                        '#19D27E', '#37DEFC', '#7B40FF',
                        '#FC4DC5'];
        return colors[Math.floor(Math.random() * colors.length)];
    }
}