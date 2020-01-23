import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'typeIcon'
})
export class TypeIconPipe implements PipeTransform {

  transform(value: any): any {
    let ico_type: string;
    switch (value) {
      case('p'):
        ico_type = 'icon-type_p';
        break;
      case('pg'):
        ico_type = 'icon-type_pg';
        break;
      case('d'):
        ico_type = 'icon-type_d';
        break;
      
      default:
        ico_type = 'icon-type_p';
        break;
    }
    return `<span class="type-icon ${ico_type}"><span class="path1"></span><span class="path2"></span></span>`;
  }

}
