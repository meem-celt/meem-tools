import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'timeFormat'
})
export class FormatTimePipe implements PipeTransform {

  transform(value: unknown, ...args: unknown[]): unknown {
    console.log(args)
    return value;
  }

}
