import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'typeIcon'
})
export class TypeIconPipe implements PipeTransform {

  transform(value: any): any {
    let ico_type: string = 'd';
    if (value) {
      ico_type = value.split(" ").map(el => el.charAt(0)).join('');
    }
    return `<div class="sbh-10 d-color icon-type text-capitalize"> ${ico_type} </div>`;
  }

}
