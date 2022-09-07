import { Component, OnInit, Output, EventEmitter, Input, SimpleChanges, OnChanges, ChangeDetectorRef } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { ActivatedRoute } from '@angular/router';
import { catchError, forkJoin, Observable, of, Subscription } from 'rxjs';
import { WizardService } from 'src/app/wizard-module/_service/wizard.service';
import { UtilsService } from 'src/app/_services/utils.service';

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
  tabSelect = false;
  addMore: string = "";
  submit = 0;
  title: string;
  customComponent = false;
  activityStartTime: number;

  constructor(private service: ApiService,
    private route: ActivatedRoute,
    private wizardService: WizardService,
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
            if (result[0]?.url) {
              this.getFormValues([{ url: result[0].url + '/$id' }]);
            } else {
              this.getFormValues(result[0]?.meta?.api_urls);
            }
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

  onTabSelect(index: number) {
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

  getFormValues(urls: any[]) {
    this.values = {};
    let apiArray: Observable<any>[] = [];
    urls.forEach(ele => {
      apiArray.push(this.service.getBaseURL((ele.url + ele.params).replace('$id', this.pageId)).pipe(catchError(error => of({}))));
    });
    forkJoin(apiArray).subscribe(results => {
      results.map((result, index) => result?.results ? { [urls[index]['key']]: result.results } : result);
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

  updateValues(event: any) {
    if (!this.values) {
      this.values = {};
    }
    this.values = {...this.values, ...event};
  }

  storeValues(event: any) {
    this.activeIndex = this.index;
    if (!this.processedValues) {
      this.processedValues = {};
    }
    this.processedValues = {...this.processedValues, ...event};
    !this.tabSelect ? this.onSubmit() : true;
    this.cdr.detectChanges();
  }

  onSubmit() {
    this.disableUpdate.emit(true);
    this.tabSelect = true;
    this.wizardService.submitWizard({ meta: this.elementTabMeta }, this.pageId, false, this.activityStartTime, 'Brief', '', false, { ngOnDestroy: () => { } }, this.processedValues).then(result => {
      this.disableUpdate.emit(false);
      this.formLoad.emit(true);
      this.activityStartTime = undefined;
    });
  }

  setStartTime() {
    if (!this.activityStartTime) {
      this.activityStartTime = new Date().getTime();
    }
  }

  resetForm() {
    this.tabsLoaded = false;
    this.allFormConfigurations = {};
    this.values = {};
    this.getActivePreset();
  }
}
