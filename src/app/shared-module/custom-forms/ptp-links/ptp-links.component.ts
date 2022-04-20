import { AfterViewInit, Component } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'ptp-links',
  templateUrl: './ptp-links.component.html',
  styleUrls: ['./ptp-links.component.scss']
})
export class PtpLinksComponent implements AfterViewInit {

  loaded: boolean = false;
  rows = [];
  columns = [
    { dataKey: 'label', name: 'Label', columnType: 'rawText', width: 150},
    { dataKey: 'url', name: 'URL', columnType: 'link', width: 400}];

  constructor(private service: ApiService) { }

  ngAfterViewInit(): void {
    this.getData();
  }

  getData() {
    this.loaded = false;
    setTimeout(() => {
      const test = { 'Create flow plan': 'https://ptp-uat.dstvmediasales.com/router?token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyU3RhdHVzIjoiQWN0aXZlIiwicm9sZSI6IkRNUyBNZWRpYSBQbGFubmVyIiwidXNlcl9uYW1lIjoibmlqdUB2b2lyby5jb20iLCJyb2xlSWQiOjIsIm90cCI6IiIsImFnZW5jeUNvZGUiOm51bGwsIm1lc3NhZ2UiOiJVc2VyIGlzIGFjdGl2ZSIsImF1dGhvcml0aWVzIjpbIklNUEVSU09OQVRJT04iLCJETVMgTWVkaWEgUGxhbm5lciJdLCJhZ2VuY3lOYW1lIjpudWxsLCJjbGllbnRfaWQiOiJ0ZXN0and0Y2xpZW50aWQiLCJ2ZXJpZnkiOmZhbHNlLCJpZCI6MjMwLCJleHAiOjE2NTAyMjk0NjQsInJlZ2lvbiI6MSwib3RwTWVzc2FnZSI6Ik9UUCBOb3QgUmVxdWlyZWQiLCJqdGkiOiJmOTU2ZjFmZC03YWFlLTRlM2MtOTEwYi0xY2M5NmE3ZTU3MDMiLCJzdGF0dXMiOiJPSyJ9.UEs90Rxl-PZFu3x0T_yPlV_mzsqcHgZWi8zAOaFcRZE&page=fporder', 'See all plans': 'https://ptp-uat.dstvmediasales.com/router?token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyU3RhdHVzIjoiQWN0aXZlIiwicm9sZSI6IkRNUyBNZWRpYSBQbGFubmVyIiwidXNlcl9uYW1lIjoibmlqdUB2b2lyby5jb20iLCJyb2xlSWQiOjIsIm90cCI6IiIsImFnZW5jeUNvZGUiOm51bGwsIm1lc3NhZ2UiOiJVc2VyIGlzIGFjdGl2ZSIsImF1dGhvcml0aWVzIjpbIklNUEVSU09OQVRJT04iLCJETVMgTWVkaWEgUGxhbm5lciJdLCJhZ2VuY3lOYW1lIjpudWxsLCJjbGllbnRfaWQiOiJ0ZXN0and0Y2xpZW50aWQiLCJ2ZXJpZnkiOmZhbHNlLCJpZCI6MjMwLCJleHAiOjE2NTAyMjk0NjQsInJlZ2lvbiI6MSwib3RwTWVzc2FnZSI6Ik9UUCBOb3QgUmVxdWlyZWQiLCJqdGkiOiJmOTU2ZjFmZC03YWFlLTRlM2MtOTEwYi0xY2M5NmE3ZTU3MDMiLCJzdGF0dXMiOiJPSyJ9.UEs90Rxl-PZFu3x0T_yPlV_mzsqcHgZWi8zAOaFcRZE&page=fporder' }
      this.formatResult(test);
    }, 1000);
    // this.service.getPTPAccessToken().toPromise().then(result => {
    //   const token = result['access_token'];
    //   this.service.getPTPFlowPlanLinks(token).toPromise().then(result => {
    //     this.formatResult(result);
    //   })
    // })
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