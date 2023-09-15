import { ChangeDetectorRef, Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { Utility } from 'src/app/_helper/utils';

@Component({
  selector: 'cell-information',
  templateUrl: './information.component.html',
  host: {
    class: 'ms-2'
  }
})
export class InformationComponent implements OnChanges {
  @Input() config: any;
  @Input() data: any;
  responseData: string;
  informationConfig: any;

  constructor(private api: ApiService, private utilsService: UtilsService,
    private cdr: ChangeDetectorRef) { }
  
  ngOnChanges(changes: SimpleChanges) {
    if (changes.data?.currentValue) {
      this.responseData = null;
    }
    if (changes.config?.currentValue) {
      this.informationConfig = this.config.meta?.information;
    }
  }

  getData() {
    if (this.informationConfig?.key && !this.responseData) {
      if (this.informationConfig?.url) {
        let params = Object.assign(this.informationConfig?.defaultParams ?? {}, Utility.renameKeyWithNewName(this.informationConfig?.mappingKey, this.data));
        lastValueFrom(this.api.getBaseURL(this.informationConfig.url + this.api.toQueryParams(params))).then(result => {
          if (result?.results) {
            result = result.results;
          }
          if (Array.isArray(result)) {
            result = result[0];
          }
          this.responseData = this.utilsService.getValueFromInfiniteDepth(this.informationConfig.key, result);
          this.cdr.detectChanges();
        });
      } else {
        this.responseData = this.utilsService.getValueFromInfiniteDepth(this.informationConfig.key, this.data);
      }
    }
  }
}
