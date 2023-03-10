import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-day-detail',
  templateUrl: './day-detail.component.html',
  styleUrls: ['./day-detail.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'container-fluid p-3'
  }
})
export class DayDetailComponent implements OnInit {
  @Input() externalData: any;
  datas: any;

  constructor(private api: ApiService,
    private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    console.log(this.externalData, "init")
    lastValueFrom(this.api.getBase('./assets/json/sdms_detail_data.json')).then(result => {
      this.datas = result;
      this.cdr.detectChanges();
    }).catch(error => {
      console.log(error)
    });
  }
}
