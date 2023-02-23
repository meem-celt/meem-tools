import { ChangeDetectorRef, Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-global-filter',
  templateUrl: './global-filter.component.html'
})
export class GlobalFilterComponent implements OnChanges {
  @Input() pageName: string;
  formLoaded = false;
  formName: string;
  reset = 0;
  // dataLoaded = false;
  dataLoaded = true;
  externalData: any;
  submitData: any;
  
  constructor(private dataShare: DataShareService, private service: ApiService, private utilService: UtilsService,
    private cdr: ChangeDetectorRef) { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes?.pageName?.currentValue) {
      // this.dataLoaded = false;
      this.reset = 0;
      this.formName = this.pageName + 'GlobalFilter';
      // lastValueFrom(this.service.getUserPreference('?section=user_preference__global_filter&name=' + this.pageName)).then(result => {
      //   if (result && Object.keys(result).length) {
      //     this.externalData = result;
      //     this.dataShare.setGlobalFilter(result);
      //   }
      //   this.dataLoaded = true;
      //   this.cdr.detectChanges();
      // });
    }
  }

  applyFilter(event: any) {
    this.dataShare.setGlobalFilter(event);
    this.submitData = event;
  }

  saveForm() {
    let data = {
      section: 'user_preference__global_filter',
      name: this.pageName,
      value: this.submitData
    };
    // lastValueFrom(this.service.postUserPreference(data)).then(result => {
    //   this.utilService.setToast('Global Filters saved successfully.');
    // });
  }

  resetForm() {
    this.dataShare.setGlobalFilter(null);
    this.formLoaded = false;
    this.reset = this.reset + 1;
  }
}
