import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'arrayToString'
})
export class ArrayToStringPipe implements PipeTransform {

  transform(value: Array<string>, args: string | Array<string>): unknown {
    let result = "";

    if (Array.isArray(args)) {
      args.forEach(val => {
        result += " | " + value[val];
      });

      result = result.substring(3);
    } else {
      result = value[args];
    }

    return result;
  }

}
