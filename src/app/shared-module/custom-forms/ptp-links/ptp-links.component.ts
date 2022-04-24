import { AfterViewInit, Component } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'ptp-links',
  templateUrl: './ptp-links.component.html',
  styleUrls: ['./ptp-links.component.scss']
})

export class PtpLinksComponent implements AfterViewInit {

  loaded: boolean = false;
  rows = [];
  columns = [
    { dataKey: 'label', name: 'Label', columnType: 'rawText', width: 150 },
    { dataKey: 'url', name: 'URL', columnType: 'link', width: 400 }];

  constructor(private service: ApiService, private utils: UtilsService) { }

  ngAfterViewInit(): void {
    this.getData();
  }

  getData() {
    this.loaded = false;
    this.service.getPTPAccessToken(null).toPromise().then(result => {
      const token = result['access_token'];
      this.service.getPTPFlowPlanLinks(token).toPromise().then(result => {
        this.formatResult(result);
      })
    }).catch(error => {
      this.utils.setToast(error.error['error_message'], 'error');
      this.loaded = true;
    })
  }

  formatResult(rows) {
    for (const [key, value] of Object.entries(rows)) {
      let obj = {};
      obj['label'] = key;
      obj['url'] = value;
      this.rows.push(obj);
    }
    this.loaded = true;
  }
}