import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'typeIcon'
})
export class TypeIconPipe implements PipeTransform {

  transform(value: any, customClasses?: any): any {
    let ico_type: string = 'd';
    if (value.includes('(') && value.includes(')')) {
      let values = value.substring(value.indexOf("(") + 1, value.indexOf(")")).split(" ");
      ico_type = values.length == 1 ? values[0] : values.length > 1 ? values.map(el => el.charAt(0)).join('') : ico_type;
    } else if (value) {
      ico_type = value.split(" ").map(el => el.charAt(0)).join('');
    }
    return `<div class="t-10 d-color icon-type text-uppercase d-flex align-items-center justify-content-center ${customClasses ? customClasses : ''}"> ${ico_type} </div>`;
  }

}
