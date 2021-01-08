import { Component } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-timepicker-append',
  templateUrl: './timepicker-append.component.html',
  styleUrls: ['./timepicker-append.component.scss']
})
export class TimepickerAppendComponent  {

  startTime:any;
  endTime:any;

  constructor(private dataShare: DataShareService) {
    this.dataShare.getTimepickerAppendTime().subscribe(obj => {
      this.startTime = obj['startTime'];
      this.endTime = obj['endTime'];
    });
  }

  callbackOnChange() {
    let obj = {
      startTime: this.startTime,
      endTime: this.endTime
    }

    this.dataShare.setTimepickerAppendTime(obj);
  }

}
