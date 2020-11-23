import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'typeIcon'
})
export class TypeIconPipe implements PipeTransform {

  transform(value: any): any {
    let ico_type: string;
    switch (value) {
      case ('p'):
      case ('Preferred Deal'):
        ico_type = 'P';
        break;
      case ('pg'):
      case ('Programmatic Guaranteed'):
        ico_type = 'PG';
        break;
      case ('d'):
      case ('Direct'):
        ico_type = 'D';
        break;
      
      default:
        ico_type = 'P';
        break;
    }

    return `<div class="sbh-10 d-color icon-type"> ${ico_type} </div>`;
  }

}
