import { Component, OnInit, Output, EventEmitter, Input, SimpleChanges, OnChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { FieldControlService } from '../../custom-forms/_service/field-control.service';
import { ActivatedRoute } from '@angular/router';
import { UntypedFormGroup } from '@angular/forms';
import { forkJoin, Observable, Subscription } from 'rxjs';
import { OrderingState } from 'src/app/_models/orderingState';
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
  @Input() isReset;
  @Input() isUpdate: number = 0;
  @Input() activeConfig;
  form: UntypedFormGroup;
  @Input() leadType;
  @Input() displayName: string = '';

  isFormArray: boolean;
  activeTabName: string;
  prevTabSelect: string;
  formValues = {};
  activePresetType: any = [];
  allFormConfigurations: any = {};
  loaded = false;
  formLoaderCounter = 0;
  formReloaded = true;
  tabName: string;
  pageId;
  formValid = true;
  customTabs = [];
  orignalCustomTabDataLength = 0;
  dynamicFormLoading = false;
  dynamicFormData: any;
  isCustomComponent: boolean = false;
  customComponent: string = '';
  private routeSub: Subscription;
  tabSelect = false;
  addMore: string = "";
  previousValues: {} = {};
  currentValues: {} = {};
  values = {};
  submit = 0;
  formFieldOrderingState: OrderingState[] = [];
  dynamicFields = [];
  fields: any[] = [];
  formAPI: any;
  submitUrl = '';

  constructor(private service: ApiService,
    private fieldCS: FieldControlService,
    private route: ActivatedRoute,
    private WizardService: WizardService,
    private utilService: UtilsService) {
    this.formValues = new Object();
    this.form = this.fieldCS.toFormGroup([]);
  }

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
            this.submitUrl = result[0]?.meta?.submitUrl;
            this.activePresetType = result[0].tab.sort((a, b) => a.orderingNumber - b.orderingNumber);
            let api: Observable<any>;
            let apiArray: Array<Observable<any>> = [];

            this.activePresetType.forEach((preset) => {
              if (preset) {
                const presetMeta = preset.meta;
                preset['isTabValid'] = true;
                if (presetMeta?.dynamicFormLoading?.key) {
                  preset['formGroup'] = preset['formGroup'] + '_' + this.leadType.toLowerCase();
                }
                presetMeta?.isCustomComponent ? this.formLoaderCounter += 1 : apiArray.push(this.service.getFormGroupConfiguration(preset?.formGroup));
                if (presetMeta?.isCustomTab) {
                  let index = this.customTabs.findIndex(ele => ele.id == preset.id);
                  if (this.customTabs.length == 0 || index == -1) {
                    this.customTabs.push(preset);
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

  onTabSelect(form_name, name) {
    if (this.activeTabName !== form_name) {
      this.submit++;
      this.tabSelect = true;
      if (this.formValid) {
        this.prevTabSelect = this.activeTabName;
        this.activeTabName = form_name;
        this.tabName = name;
        const presetMeta = this.activePresetType.filter(f => f.formGroup === form_name)[0].meta;
        if (presetMeta?.isCustomComponent) {
          this.isCustomComponent = true;
          this.isFormArray = false;
          this.customComponent = presetMeta['customComponent'];
          return;
          // Need not bother about rest of this function if it is a custom component. 
        }
        this.isCustomComponent = false;
        this.isFormArray = this.allFormConfigurations[form_name][0].isArray;
      }
    }
  }

  setActiveTabOnload() {
    setTimeout(() => {
      this.onTabSelect(this.activePresetType[0].formGroup, this.activePresetType[0].displayName ? this.activePresetType[0].displayName : this.activePresetType[0].name);
      this.loaded = true;
      this.formReloaded = true;
      this.formLoad.emit(true);
    }, 4000);
  }

  getFormValues(urls) {
    this.formValues = {};
    urls.forEach(ele => {
      this.service.getBaseURL(ele.url.replace('$id', this.route.snapshot.paramMap.get("id"))).subscribe({
        next: (result: any) => {
          let value = result?.results ? { [ele?.key]: result.results } : result;
          this.formValues = { ...this.formValues, ...value };
        }
      })
    });
  }

  getFormConfiguration(api) {
    api.subscribe({
      next: (result: any) => {
        if (result.length > 0) {
          result.forEach(config => {
            this.formLoaderCounter += 1;
            if (config.results.length > 0 && config.results[0].form.length > 0) {
              this.allFormConfigurations[config.results[0].form[0].name] = config.results;
            }
          })
        }
        if (this.formLoaderCounter % this.activePresetType.length === 0) {
          this.setActiveTabOnload();
        }
      }
    });
  }

  getActiveTab() {
    return this.activePresetType.filter(el => el.formGroup === this.activeTabName)[0];
  }

  isTabActive(formName) {
    return formName.includes(this.activeTabName);
  }

  showFormMarker(event) {
    this.formValid = event;
    this.activePresetType.filter(f => f.formGroup === this.activeTabName)[0]['isTabValid'] = event;
  }

  updateValues(values) {
    this.formValues = { ...this.formValues, values };
  }

  storeValues(values: any) {
    this.values = { ...this.values, ...values };
    !this.tabSelect ? this.onSubmit(this.values) : true;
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
    this.formValues = { ...this.formValues, ...values };
    this.disableUpdate.emit(true);
    this.tabSelect = true;
    postApis.push(this.service.patchBaseURL(this.submitUrl, this.pageId, values));
    postApis.push(...this.setCustomSubmitRequest(values));
    this.WizardService.createAndUpdateMultipleRequests(postApis)
      .then(() => {
        this.utilService.setToast(this.allFormConfigurations[this.activeTabName][0].success_snackbar.message, 'success');
        this.disableUpdate.emit(false);
        this.formLoad.emit(true);
      })
      .catch(() => {
        this.utilService.setToast(this.allFormConfigurations[this.activeTabName][0].error_snackbar.message, 'error');
        this.disableUpdate.emit(false);
        this.formLoad.emit(true);
      })
  }


  resetForm() {
    this.loaded = false;
    this.allFormConfigurations = {};
    this.formReloaded = false;
    this.form = this.fieldCS.toFormGroup([]);
    this.formValues = {};
    this.getActivePreset();
  }

  ngOnDestroy() {
    if (this.routeSub) {
      this.routeSub.unsubscribe();
    }
  }

}