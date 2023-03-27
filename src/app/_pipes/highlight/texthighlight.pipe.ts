import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'texthighlight'
})
export class TexthighlightPipe implements PipeTransform {
  truncatedText;

  transform(data, search, width, showTooltip = true): string {
    if (search && data) {
      this.setEllipsesText(width, data, showTooltip);
      let pattern = search.replace(/[\-\[\]\/\{\}\(\)\*\+\?\.\\\^\$\|]/g, '\\$&');
      pattern = pattern.split(' ').filter((t) => {
        return t.length > 0;
      }).join('|');
      const regex = new RegExp(pattern, 'gi');
      const text = this.truncatedText.replace(regex, (match) => `<span class = "background-light-blue">${match}</span>`);
      const html = `<span class="t-12 d-color ml-2">${text}</span>`
      return html;
    } else {
      this.setEllipsesText(width, data, showTooltip);
      const html = `<span class="t-12 d-color ml-2">${this.truncatedText}</span>`
      return html;
    }
  }

  setEllipsesText(parentWidth, data, showTooltip) {
    let text = data.display_entity_name || data.name;
    if (showTooltip) {
      if (parentWidth !== 0) {
        let fontSize = '14px';
        let textLength = text.toString().length;
        let element = document.createElement('canvas');
        let context = element.getContext("2d");
        context.font = `${fontSize} sans-serif`;
        let wordLength = context.measureText(text).width;
        if (wordLength > parentWidth) {
          let finallength = Math.round((text.length / wordLength) * parentWidth);
          this.truncatedText = text.toString().substring(0, finallength - 8) + '...' + text.toString().substring(textLength - 3, textLength);
          data["toolTipText"] = data.name;
        } else {
          this.truncatedText = text;
        }
      }
    } else {
      this.truncatedText = text;
    }
  }

}
