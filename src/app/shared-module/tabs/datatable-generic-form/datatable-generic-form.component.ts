import { Component, OnInit, Output, EventEmitter, Input, SimpleChanges, OnChanges, ChangeDetectorRef } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { ActivatedRoute } from '@angular/router';
import { forkJoin, Observable, Subscription } from 'rxjs';
import { WizardService } from 'src/app/wizard-module/_service/wizard.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-datatable-generic-form',
  templateUrl: './datatable-generic-form.component.html',
  styleUrls: ['./datatable-generic-form.component.scss']
})
export class DatatableGenericFormComponent implements OnInit, OnChanges {
  @Output() public formLoad = new EventEmitter<boolean>();
  @Output() public disableUpdate = new EventEmitter<boolean>();
  @Input() isReset: any;
  @Input() isUpdate: number = 0;
  @Input() activeConfig: string;
  index: number = 0;
  activeIndex: number = 0;
  activeTabStatus = [];
  values = {};
  processedValues = {};
  tabs: any = [];
  allFormConfigurations: any = {};
  tabsLoaded = false;
  loaded = false;
  tabName: string;
  pageId;
  formValid = true;
  customTabs = [];
  elementTabMeta: any;
  private routeSub: Subscription;
  tabSelect = false;
  addMore: string = "";
  submit = 0;
  title: string;
  customComponent = false;
  constructor(private service: ApiService,
    private route: ActivatedRoute,
    private WizardService: WizardService,
    private utilService: UtilsService,
    private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.formLoad.emit(false);
    this.pageId = this.route?.snapshot?.paramMap.get("id");
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes?.isReset?.currentValue) {
      this.resetForm();
    }
    if (changes?.isUpdate?.currentValue && changes.isUpdate.currentValue !== changes.isUpdate.previousValue) {
      this.tabSelect = false;
      this.submit++;
    }
    if (changes?.activeConfig?.currentValue && changes.activeConfig.currentValue !== changes.activeConfig.previousValue) {
      this.activeConfig = changes.activeConfig.currentValue;
      this.getActivePreset();
    }
  }

  getActivePreset() {
    if (this.activeConfig) {
      this.service.getTabConfiguration(this.activeConfig).subscribe({
        next: (result: any) => {
          if (result && result.length > 0 && result[0]?.tab.length > 0) {
            result[0]?.meta?.api_urls.length > 0 ? this.getFormValues(result[0]?.meta?.api_urls) : true;
            this.title = result[0].title;
            this.elementTabMeta = result[0]?.meta;
            this.tabs = result[0].tab.sort((a, b) => a.orderingNumber - b.orderingNumber);
            let api: Observable<any>;
            let apiArray: Array<Observable<any>> = [];
            this.tabs.forEach((tab: any) => {
              if (tab) {
                const tabMeta = tab.meta;
                this.activeTabStatus.push(true);
                tabMeta?.isCustomComponent ? '' : apiArray.push(this.service.getFormGroupConfiguration(tab?.formGroup));
                if (tabMeta?.isCustomTab) {
                  let index = this.customTabs.findIndex(ele => ele.id == tab.id);
                  if (this.customTabs.length == 0 || index == -1) {
                    this.customTabs.push(tab);
                  }
                }
              }
            });
            api = forkJoin(apiArray);
            this.getFormConfiguration(api);
          }
        }
      })
    }
  }

  onTabSelect(index) {
    if (index !== this.activeIndex) {
      this.index = index;
      this.loaded = false;
      this.submit++;
      this.tabSelect = true;
      if (this.formValid) {
        let tab = this.tabs[index];
        this.customComponent ? this.activeIndex = index : this.customComponent = false;
        tab?.meta?.isCustomComponent ? this.customComponent = true : true
      }
    }
  }

  setActiveTabOnload() {
    setTimeout(() => {
      this.onTabSelect(0);
      this.tabsLoaded = true;
      this.formLoad.emit(true);
    }, 4000);
  }

  getFormValues(urls) {
    this.values = {};
    urls.forEach(ele => {
      this.service.getBaseURL(ele.url.replace('$id', this.route.snapshot.paramMap.get("id"))).subscribe({
        next: (result: any) => {
          let value = result?.results ? { [ele?.key]: result.results } : result;
          this.values = { ...this.values, ...value };
        }
      })
    });
  }

  getFormConfiguration(api) {
    api.subscribe({
      next: (result: any) => {
        if (result.length > 0) {
          result.forEach(config => {
            if (config.results.length > 0 && config.results[0].form.length > 0) {
              this.allFormConfigurations[config.results[0].form[0].name] = config.results;
            }
          });
          this.setActiveTabOnload();
        }
      }
    });
  }

  showFormMarker(event) {
    this.formValid = event;
    this.activeTabStatus[this.activeIndex] = event;
  }

  updateValues(values){
    this.values = {...this.values, ...values}
  }

  storeValues(values: any) {
    this.activeIndex = this.index;
    this.processedValues = { ...this.processedValues, ...values };
    this.values = {...this.values, ...this.processedValues};
    !this.tabSelect ? this.onSubmit(this.processedValues) : true;
    this.cdr.detectChanges();
  }

  setCustomSubmitRequest(values) {
    let submitApis: Array<Observable<any>> = [];
    if (this.customTabs.length > 0) {
      this.customTabs.forEach(tab => {
        let customData = {};
        this.allFormConfigurations[tab['formGroup']][0].fields.forEach(field => {
          if (values.hasOwnProperty(field.key)) {
            customData[field.key] = values[field.key];
            delete values[field.key];
          }
        });
        Object.values(customData).forEach(values => {
          if (Array.isArray(values) && values.length > 0 && this.allFormConfigurations[tab['formGroup']]?.[0]?.meta?.['postDataUrl']) {
            values.forEach(async val => {
              Object.keys(val).forEach(key => {
                if (typeof val[key] == "object" && val[key]?.id) {
                  val[key] = val[key].id;
                }
                val['lead'] = this.pageId;
              });
              if (val?.id) {
                submitApis.push(this.service.patchBaseURL(this.allFormConfigurations[tab['formGroup']][0].meta['postDataUrl'], val.id, val));
              } else {
                submitApis.push(this.service.postBaseURL(this.allFormConfigurations[tab['formGroup']][0].meta['postDataUrl'], val));
              }
            })
          }
        });
      });
    }
    return submitApis;
  }

  onSubmit(values: any) {
    let postApis: Array<Observable<any>> = [];
    this.disableUpdate.emit(true);
    this.tabSelect = true;
    postApis.push(this.service.patchBaseURL(this.elementTabMeta?.submitUrl, this.pageId, values));
    postApis.push(...this.setCustomSubmitRequest(values));
    this.WizardService.createAndUpdateMultipleRequests(postApis)
      .then(() => {
        this.utilService.setToast(this.elementTabMeta?.successMessage, 'success');
        this.disableUpdate.emit(false);
        this.formLoad.emit(true);
      })
      .catch(() => {
        this.utilService.setToast(this.elementTabMeta?.errorMessage, 'error');
        this.disableUpdate.emit(false);
        this.formLoad.emit(true);
      })
  }


  resetForm() {
    this.tabsLoaded = false;
    this.allFormConfigurations = {};
    this.values = {};
    this.getActivePreset();
  }

  ngOnDestroy() {
    if (this.routeSub) {
      this.routeSub.unsubscribe();
    }
  }

}