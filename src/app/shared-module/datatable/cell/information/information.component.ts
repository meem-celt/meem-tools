import { ChangeDetectorRef, Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { Utility } from 'src/app/_helper/utils';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'cell-information',
  templateUrl: './information.component.html',
  styleUrls: ['./information.component.scss'],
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
    }
  }


  getData() {
    if (!this.responseData) {
      const params = Utility.renameKeyWithNewName(this.informationConfig?.mappingKey, this.data);
      lastValueFrom(this.api.getBaseURL(this.informationConfig.url + this.api.toQueryParams(params) )).then(result => {
          eval(this.informationConfig?.eval)
          this.cdr.detectChanges();
      });
    }
  }


  get tooltip() {
    if (this.responseData) {
      return this.responseData;
    } else {
      return "Loading..."
    }
  }
}