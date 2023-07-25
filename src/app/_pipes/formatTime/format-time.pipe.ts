import { Pipe, PipeTransform } from '@angular/core';
import { PrefrencesService } from 'src/app/_services/preferences.service';

@Pipe({
  name: 'timeFormat'
})
export class FormatTimePipe implements PipeTransform {
  timeZone = 'UTC';
  constructor( private preferences: PrefrencesService) {
    this.preferences.getPreferences().subscribe({ next: result => {
      const index = result.findIndex(x => x['name'] === "display_time_zone");
      this.timeZone = index > -1 && result[index] && result[index]['value'] ? result[index]['value'] : 'UTC';
    }, error: error => {}});
  }
  transform(value: any, ...args: unknown[]): Date {
    if(value) {
      if(!isNaN(new Date(value).getTime())) {
        return new Date((typeof value === "string" ? new Date(value) : value).toLocaleString("en-US", {timeZone: this.timeZone}));
      }
    }
  }
}
