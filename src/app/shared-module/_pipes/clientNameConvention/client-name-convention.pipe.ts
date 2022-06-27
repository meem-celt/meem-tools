import { Pipe, PipeTransform } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ClientNameConventionService } from 'src/app/_services/clientNameConvention.service';

@Pipe({
  name: 'clientNameConvention'
})
export class ClientNameConventionPipe implements PipeTransform {
  constructor(private service: ClientNameConventionService) { }

  transform(value: string): Observable<string> {
    return this.service.getClientNameConventions().pipe(
      map((result) => {
        if (result && value && Array.isArray(result)) {
          const index = result.findIndex(el => el.identifiers.toLowerCase() === value.toLowerCase());
          if (index >= 0) {
            return result[index]['value'].toString();
          } else {
            return value;
          }
        } else {
          return value;
        }
      })
    );
  }
}
