import { Component, Input } from '@angular/core';
import { Utility } from 'src/app/_helper/utils';
import { ApiService } from 'src/app/_services/api.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-history',
  templateUrl: './history.component.html',
  styleUrls: ['./history.component.scss']
})
export class HistoryComponent {
  @Input() historyData;
  @Input() meta;
  isNumber = isNaN;
  showActionButton = false;

  constructor(private service: ApiService,
    private utilsService: UtilsService) { }

  actionOnClick(action) {
    if (action.type) {  
      switch (action.type) {
        case ('download'):
          const downloadMeta = action.download;
          if (downloadMeta?.url) {
            const params = downloadMeta.urlParams ? downloadMeta.urlParams : {};
            downloadMeta?.['lookUpParam'] && this.historyData?.hasOwnProperty(downloadMeta['lookUpParam']) ? params[downloadMeta['lookUpParam']] = this.historyData[downloadMeta['lookUpParam']] : '';
            const url = downloadMeta.url + this.service.toQueryParams(params);
            if (url) {
              this.service.getBaseURL(url).subscribe({
                next: result => {
                  const downloadkey = downloadMeta?.['lookUpKeyInDownloadData'];
                  if (result && Array.isArray(result?.results) && result.results.length > 0 && result.results[0].hasOwnProperty(downloadkey) && result.results[0][downloadkey]) {
                    Utility.downloadFile(result.results[0][downloadkey]);
                    downloadMeta?.success ? this.utilsService.setToasterHTML('success', downloadMeta?.success, 'close') : '';
                  }
                }, error: error => {
                  downloadMeta?.error ? this.utilsService.setToasterHTML('warning', downloadMeta?.error) : 'close';
                }
              });
            }
          }

        default:
          return;
      }
    }
  }
}
