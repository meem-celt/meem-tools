import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'texthighlight'
})
export class TexthighlightPipe implements PipeTransform {

  transform(text: string, search): string {
   if (search && text) {
     let pattern = search.replace(/[\-\[\]\/\{\}\(\)\*\+\?\.\\\^\$\|]/g, '\\$&');
     pattern = pattern.split(' ').filter((t) => {
       return t.length > 0;
     }).join('|');
     const regex = new RegExp(pattern, 'gi');
     text = text.replace(regex, (match) => `<span class = "background-live-green">${match}</span>`);
     const html = `<span class="t-12 ts6 d-color ml-2">${text}</span>`
     return html;
   } else {
     return text;
   }

}

}
