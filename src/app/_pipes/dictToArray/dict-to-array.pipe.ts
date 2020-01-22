import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'dictToArray'
})
export class DictToArrayPipe implements PipeTransform {

  transform(value: any, end: number): any {
    if (typeof value == 'string'){
      value = value.split(", ");
    }
    let arr = [];
    let i = 0;
    for (let key in value) {
      if(i == end){
        break;
      }
      arr.push({key: key, value: value[key]});
      i++;
    }
    return arr;
  }

}
