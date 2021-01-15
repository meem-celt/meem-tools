import { Component } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-timepicker-single-append',
  templateUrl: './timepicker-single-append.component.html',
  styleUrls: ['./timepicker-single-append.component.scss']
})
export class TimepickerSingleAppendComponent  {

  time:any;

  constructor(private dataShare: DataShareService) {
    this.dataShare.getTimepickerSingleAppendTime().subscribe(obj => {
      this.time = obj['time'];
    });
  }

  callbackOnChange() {
    let obj = {
      time: this.time
    }

    this.dataShare.setTimepickerSingleAppendTime(obj);
  }

}
