import { Component } from '@angular/core';
import { DataShareService } from './../_services/dataShare.service';

@Component({
  selector: 'app-common-loader',
  templateUrl: './loader.component.html',
  styleUrls: ['./loader.component.scss']
})
export class LoaderComponent {
  loading = false;
  loaderPosition = 50;
  loaderSize = 4;

  constructor(private dataShare: DataShareService) {
    this.dataShare.getLoaderState().subscribe(result => {
      if (result) {
        this.loading = result['loading'];
        if (result['loading']) {
          if (!result['loaderPosition']) {
            this.loaderPosition = 50;
          } else {
            this.loaderPosition = result['loaderPosition'];
          }

          if (result['loaderSize']) {
            this.loaderSize = result['loaderSize'];
          } else {
            this.loaderSize = 3;
          }
        }
      }
    });
  }
}
