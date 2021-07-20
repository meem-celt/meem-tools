import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'typeIcon'
})
export class TypeIconPipe implements PipeTransform {

  transform(value: any,customClasses ?: any): any {
    let ico_type: string = 'd';
    if (value) {
      ico_type = value.split(" ").map(el => el.charAt(0)).join('');
    }
    return `<div class="t-10 d-color icon-type text-uppercase d-flex align-items-center justify-content-center ${ customClasses ? customClasses : '' }"> ${ico_type} </div>`;
  }

}
