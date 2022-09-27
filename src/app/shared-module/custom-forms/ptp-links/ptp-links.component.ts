import { AfterViewInit, ChangeDetectorRef, Component } from '@angular/core';
import { firstValueFrom } from 'rxjs';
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
    { dataKey: 'label', name: 'Label', columnType: 'rawText', width: 200 },
    { dataKey: 'url', name: 'URL', columnType: 'urlLink', width: 310 }];

  constructor(private service: ApiService, private utils: UtilsService, private cdr: ChangeDetectorRef) { }

  ngAfterViewInit(): void {
    this.getData();
  }

  getData() {
    this.rows = [];
    this.loaded = false;
    firstValueFrom(this.service.getPTPAccessToken(null)).then(result => {
      firstValueFrom(this.service.getPTPFlowPlanLinks({ 'access_token': result['access_token'] })).then(result => {
        this.formatResult(result);
      });
    }).catch(error => {
      this.utils.setToast(error.error['error_message'], 'error');
      this.loaded = true;
      this.cdr.detectChanges();
    });
  }

  formatResult(rows) {
    for (const [key, value] of Object.entries(rows)) {
      let obj = {};
      obj['label'] = key;
      obj['url'] = value;
      this.rows.push(obj);
    }
    this.loaded = true;
    this.cdr.detectChanges();
  }

  get emptyMessage() {
    return `
        <img src="./assets/images/search-empty-state.svg" class="p-3" style="scale: 0.75">
        <div class="text p-3 w-25">
            <div class="sbh-20 d-color">No results found!</div>
            <div class="message t-12 d-color mt-2 op5">Looks like there are no PTP links to display.</div>
        </div>
    `;
  }
}