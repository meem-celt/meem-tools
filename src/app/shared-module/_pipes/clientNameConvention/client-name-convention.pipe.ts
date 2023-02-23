import { Pipe, PipeTransform } from '@angular/core';
import { UtilsService } from 'src/app/_services/utils.service';

@Pipe({
  name: 'clientNameConvention'
})
export class ClientNameConventionPipe implements PipeTransform {
  constructor(private utilService: UtilsService) { }

  transform(value: string, exact = false): Promise<string> {
    return this.utilService.setClientNameConventionForSentence(value, exact);
  }
}
