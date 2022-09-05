import { Component, Input, AfterViewInit, ChangeDetectorRef, SimpleChanges, Output, EventEmitter } from '@angular/core';
import { UntypedFormGroup, UntypedFormArray, UntypedFormBuilder } from '@angular/forms'
import { FieldControlService } from '../_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { NotificationService } from 'src/app/_services/notification.service';

@Component({
  selector: 'app-multi-input-fields',
  templateUrl: './multi-input-fields.component.html'
})
export class MultiInputFieldsComponent implements AfterViewInit {
  @Input() form: UntypedFormGroup;
  @Input() fields: any;
  @Input() formName: string;
  checkUrl: boolean = true;
  formFields = [];
  array: UntypedFormArray;
  formLoaded: boolean = false;
  buttonText = 'Add more';
  externalCall: boolean = false;
  activeUrl: any;
  id: any;
  attributes: any[] = [];
  title: string;
  editButton: string;
  readOnlyFormLoaded: boolean = false;
  readOnly: boolean = false;
  meta: any;
  noLabel: boolean = false;
  lookUp: any ={id:''}; 
  currentURL: string;
  style: any;
  initialLoad: boolean = true;
  disabled = false;
  permission: string;
  url: string;
  constructor(private fieldCS: FieldControlService, private api: ApiService,
    private cdr: ChangeDetectorRef, private utilService: UtilsService,
    private dataShare: DataShareService,
    private fb: UntypedFormBuilder,
    private notificationService: NotificationService) { }

  ngAfterViewInit() {
    this.getFormGroup();
    this.dataShare.getReadOnlyMultiInput().subscribe((result: any) => {
      this.checkUrl = result.url === this.currentURL ? false : true; 
      if (result.hasOwnProperty('readOnly')) {
        this.readOnly = result.readOnly;
        this.formLoaded = false;
        this.readOnlyFormLoaded = true;
        this.currentURL = result.url;
        this.externalCall = true;
        if (this.initialLoad) {
          this.initialLoad = false;
        } else {
          this.checkExternalCall();
        }
      }
    })

    if (this.fields?.metaData) {
      if (this.fields.metaData?.buttonText) {
        this.buttonText = this.fields.metaData.buttonText;
      }
    }
    this.dataShare.getPermission().subscribe(permission=>{
      permission ? this.permission = permission : '';
    })
  }

  getFormGroup() {
    let formName  = this.formName + '_'  + this.fields.key;
    this.api.getFormGroupConfiguration(formName).subscribe((result: any) => {
      if (result && result['results'] && result['results'][0] && result['results'][0]['fields']) {
        this.meta = result['results'][0].meta;
        this.title = result['results'][0].title ? result['results'][0].title : '';
        this.editButton = this.meta?.['editTitle'] ? this.meta['editTitle'] : '';
        this.url = result['results'][0].url;
        this.style = this.meta?.style;
        this.formFields = this.fieldCS.toExistingFormFieldObjects(this.formFields, result['results'][0]['fields']);
        this.form.setControl(this.fields.key, new UntypedFormArray([]));
        this.array = this.form.get(this.fields.key) as UntypedFormArray;
        if (this.meta && this.meta.noLabel) {
          this.noLabel = this.meta.noLabel;
        }
        this.setValues();
        this.formLoaded = this.externalCall ? false : true;
        this.checkExternalCall();
        this.setCustomData();
      }
    });
  }

  checkExternalCall() {
    if (this.externalCall && this.currentURL && this.checkUrl) {
      this.getAttributesDetails(this.currentURL);
    }
  }

  setValues() {
    if (this.fields?.value?.length > 0) {
      for (let i = 0; i < this.fields.value.length; i++) {
        this.addItem();
      }
      this.form.setControl(this.fields.key, this.setExistingValues(this.fields.value));
    } else {
      this.addItem();
    }
  }

  addItem() {
    this.array.push(this.fieldCS.toFormGroup(this.formFields));
    this.cdr.detectChanges();
  }

  getAttributesDetails(url: any) {
    if(url){
      this.api.getBaseURL(url).subscribe(result => {
        let param = this.meta ? this.meta['urlParam'] : 'results';
        if(result.hasOwnProperty(param) || (result.length>0 && result[0].hasOwnProperty(param))){
          this.attributes = result.hasOwnProperty(param) ? result[param] : result[0][param];
          this.dataShare.setLoaderState({ loading: false });
          this.form.setControl(this.fields.key, this.setExistingValues(this.attributes));
          this.initialLoad ? this.readOnlyFormLoaded = true: '';
        }
      })
    }
  }

  setExistingValues(attributes: any[]): UntypedFormArray {
    this.array = new UntypedFormArray([]);
    attributes.forEach(ele => {
      let obj = {};
      if (this.meta?.['lParam']) {
        obj[this.meta['lParam']] = ele[this.meta['lParam']];
        obj[this.meta['rParam']] = [ele[this.meta['rParam']]];
      } else {
        obj = ele;
      }
      this.array.push(this.fb.group({
        ...obj
      })
      )
    })
    return this.array;
  }

  setCustomData() {
    if (this.meta?.['setCustomData']) {
      const value = this.meta['setCustomData']['value'];
      if (value && !this.fields.value)
        this.form.setControl(this.fields.key, this.setExistingValues(value));
        this.cdr.detectChanges();
    }
  }

  setCustomDataByUrl() {
    if (this.meta?.['setCustomDataByUrl']) {
      const url = this.meta['setCustomDataByUrl']['url'];
      const lookUpKey = this.meta['setCustomDataByUrl']['lookUpKey'];
      if (url)
        if (this.meta['setCustomDataByUrl']['setCustomDNDData']) {
          const getData = async () => await this.notificationService.getIfPauseOrDNDNotificationEnabledByUser('DND', this.meta['setCustomDataByUrl']);
          getData().then(res => {
            this.form.setControl(this.fields.key, this.setExistingValues(res));
          });
        }
    }
  }

  deleteItem(index: number) {
    if (this.meta?.delete && index < this.array.value.length &&  this.array.value[index].id) {
      this.dataShare.showDialogBox({
        icon: "icon2-warning",
        title:  "DELETE",
        message: "Are you sure you want to delete ?",
        actions: [
          {
            text: "Cancel",
            class: "btn btn-light btn-lg sbh-14 d-color mr-2",
            onClick: () => {
              return;
             }
          }, {
            text:  "Delete",
            class: "btn btn-primary sbh-14 btn-lg",
            onClick: () => {
              this.dataShare.setLoaderState({ loading: true });
              this.api.deleteBaseUrl(this.url, this.array.value[index].id).subscribe({
                next: () => {
                  this.array.removeAt(index);
                  this.dataShare.setLoaderState({ loading: false });
                  this.utilService.setToast("Deleted successfully", 'success');
                },
                error: () => {
                  this.dataShare.setLoaderState({ loading: false });
                  this.utilService.setToast("Failed to delete", 'error');
                }
              });
            }
          }
        ]
      });
    } else {
      this.array.removeAt(index);
    }
    this.cdr.detectChanges();
  }
}
