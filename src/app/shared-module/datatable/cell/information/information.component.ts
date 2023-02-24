import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { Utility } from 'src/app/_helper/utils';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'cell-information',
  templateUrl: './information.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ml-2'
  }
})
export class InformationComponent implements OnChanges {
  @Input() config;
  @Input() data;
  responseData;
  informationConfig;

  constructor(private api: ApiService,
    private cdr: ChangeDetectorRef) {
  }
  
  ngOnChanges(changes: SimpleChanges) {
    if (changes.data.currentValue) {
      this.responseData = null;
    }
    if (changes.config.currentValue) {
      if(this.config && this.config?.meta && this.config.meta?.information) {
        this.informationConfig = this.config.meta?.information;
      } else {
        this.informationConfig = null;
      }
      this.cdr.detectChanges();
    }
  }


  getData() {
    if (!this.responseData) {
      let params = Object.assign(this.informationConfig?.defaultParams ?? {}, Utility.renameKeyWithNewName(this.informationConfig?.mappingKey, this.data));
      lastValueFrom(this.api.getBaseURL(this.informationConfig.url + this.api.toQueryParams(params) )).then(result => {
          eval(this.informationConfig?.eval)
          this.cdr.detectChanges();
      });
    }
  }
}