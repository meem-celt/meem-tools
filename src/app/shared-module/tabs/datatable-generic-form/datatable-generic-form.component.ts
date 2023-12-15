import { Component, Input, SimpleChanges, OnChanges, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { catchError, forkJoin, Observable, of, Subscription } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { WizardService } from 'src/app/wizard-module/_service/wizard.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { DatatableState } from '../../datatable/datatable-state';
import { BaseInputField } from 'src/app/shared-module/custom-forms/base-input.field';

@Component({
  selector: 'app-datatable-generic-form',
  templateUrl: './datatable-generic-form.component.html',
  styleUrls: ['./datatable-generic-form.component.scss']
})
export class DatatableGenericFormComponent implements OnChanges {
  @Input() activeConfig: string;
  @Input() permission: string;
  index: number = 0;
  activeIndex: number = 0;
  activeTabStatus = [];
  values: any = {};
  processedValues = {};
  tabs: any = [];
  allFormConfigurations: any = {};
  tabsLoaded = false;
  loaded = false;
  pageId;
  elementTabMeta: any;
  tabSelect = false;
  submit = 0;
  reset = 0;
  configs: any;
  title: string;
  activityStartTime: number;
  reloadSubscription: Subscription
  emptyState: string;
  isActionShown: boolean;

  constructor(private service: ApiService,
    private route: ActivatedRoute,
    private wizardService: WizardService,
    private cdr: ChangeDetectorRef,
    private dataShare: DataShareService, 
    private utilService: UtilsService) { 
    this.reloadSubscription = this.dataShare.getPageReload().subscribe(result => {
      if (result && this.loaded) {
        this.loaded = false;
        this.tabsLoaded = false;
        this.getActivePreset();
      }
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes?.activeConfig?.currentValue && changes.activeConfig.currentValue !== changes.activeConfig.previousValue) {
      this.activeConfig = changes.activeConfig.currentValue;
      this.getActivePreset();
    }
  }

  getActivePreset() {
    this.pageId = this.route?.snapshot?.paramMap.get("id");
    if (this.activeConfig) {
      this.service.getTabConfiguration(this.activeConfig).subscribe({
        next: (result: any) => {
          if (result && result.length > 0 && result[0]?.tab.length > 0) {
            this.configs = result[0];
            this.getFormValues(this.configs);
          }
        }
      })
    }
  }

  onTabSelect(index: number) {
    if (index !== this.activeIndex) {
      this.index = index;
      this.submit++;
      this.tabSelect = true;
      if (!this.tabs[this.activeIndex]?.formGroup) {
        this.activeIndex = index;
      }
    }
  }

  getFormValues(config: any, loadForm = true) {
    this.values = loadForm ? this.values : {};
    this.title = config.title;
    this.elementTabMeta = config?.meta;
    this.isActionShown = config?.meta?.hideActionButton;
    this.tabs = config.tab.sort((a, b) => a.orderingNumber - b.orderingNumber);
    let apiArray: Observable<any>[] = [];
    let formApiArray: Array<Observable<any>> = [];
    let urls = config?.url ? [{ url: config.url, params: '/$id/' }] : config?.meta?.api_urls;
    urls.forEach(ele => {
      apiArray.push(this.service.getBaseURL((ele.url + ele.params).replace('$id', this.pageId)).pipe(catchError(() => of({}))));
    });
    this.tabs.forEach((tab: any) => {
      tab && tab?.formGroup ? formApiArray.push(this.service.getFormGroupConfiguration(tab?.formGroup)) : true;
    });
    forkJoin([forkJoin(apiArray), forkJoin(formApiArray)]).subscribe(results => {
      let formattedResults: any = results[0].map((result, index) => {
        let returnValue = result?.results ?? result;
        if (urls[index]['key']) {
          returnValue = { [urls[index]['key']]: returnValue };
        }
        return returnValue;
      });
      if(config?.meta?.additionKeys?.length){
        if(formattedResults?.[0]?.[config?.meta?.resultKey]?.length){
          config?.meta?.additionKeys.forEach((obj) => {
            formattedResults[0][config?.meta?.resultKey].forEach((item, index) => {
              formattedResults[0][config?.meta?.resultKey][index][Object.entries(obj)[0][0]] = Object.entries(obj)[0][1]
            })
          })
        } else {
          this.emptyState =  DatatableState.getEmptyState(config?.meta?.emptyStateText, false, false, true);
        }
      }
      this.values = Object.assign({}, ...formattedResults);
      sessionStorage.setItem('datatable', JSON.stringify(this.values));
      loadForm ? this.getFormConfiguration(results[1]) : this.loaded = true;
      this.cdr.detectChanges()
    });
  }

  getFormConfiguration(configs: any[]) {
    if (configs.length > 0) {
      configs.forEach(config => {
        if (config.results.length > 0 && config.results[0].form.length > 0) {
          this.allFormConfigurations[config.results[0].form[0].name] = config.results;
          this.activeTabStatus.push(this.isFormEmpty(config.results[0].fields));
        }
      });
      this.tabsLoaded = true;
      this.onTabSelect(0);
    }
  }

  isFormEmpty(fields: any) {
    let formHasValues = false;
    fields.forEach((field: any) => {
      if (this.values?.hasOwnProperty(field.key) && this.values[field.key] && !formHasValues) {
        Array.isArray(this.values[field.key]) && this.values[field.key].length > 0 ? formHasValues = true : !Array.isArray(this.values[field.key]) ? formHasValues = true : true;
      }
    })
    return formHasValues;
  }

  updateValues(event: any) {
    !event || Object.keys(event).length == 0 ? this.allFormConfigurations[this.tabs[this.activeIndex].formGroup][0].fields.forEach((field: any) => delete this.values[field.key]) : true;
    let finalData = this.utilService.setSubmitData(JSON.parse(sessionStorage.getItem('datatable')), event, this.allFormConfigurations[this.tabs[this.activeIndex].formGroup][0].fields);
    sessionStorage.setItem('datatable', JSON.stringify(finalData));
    this.values = finalData;
    this.activeTabStatus[this.activeIndex] = this.isFormEmpty(this.allFormConfigurations[this.tabs[this.activeIndex].formGroup][0].fields);
  }

  storeValues(event: any) {
    let finalData = this.utilService.setSubmitData(JSON.parse(sessionStorage.getItem('datatableProcessed')), event, this.allFormConfigurations[this.tabs[this.activeIndex].formGroup][0].fields);
    sessionStorage.setItem('datatableProcessed', JSON.stringify(finalData));
    this.processedValues = finalData;
    this.activeIndex = null;
    setTimeout(() => {
      this.activeIndex = this.index;
      this.cdr.detectChanges();
    }, 50);
    !this.tabSelect ? this.onSubmit() : true;
  }

  onSubmit() {
    this.tabSelect = true;
    this.loaded = false;
    this.wizardService.submitWizard({ meta: this.elementTabMeta }, this.pageId, false, this.activityStartTime, 'Lead', false, { ngOnDestroy: () => { } }, false, this.values, this.processedValues, 'datatableForm').then(result => {
      result ? this.getFormValues(this.configs, false) : this.loaded = true;
      this.activityStartTime = undefined;
      this.processedValues = {};
      this.cdr.detectChanges();
    });
  }

  setStartTime() {
    if (!this.activityStartTime) {
      this.activityStartTime = new Date().getTime();
    }
  }

  resetForm() {
    this.reset++;
    this.activityStartTime = undefined;
    this.loaded = false;
    this.processedValues = {};
    this.values = {};
    this.getFormValues(this.configs, false);
  }

  ngOnDestroy() {
    this.reloadSubscription.unsubscribe();
  }
}
