import { ChangeDetectorRef, Component, ElementRef, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { format } from 'date-fns/esm';
import { firstValueFrom } from 'rxjs';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { SnackBarMessage } from 'src/app/_models/snackbar';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-action-item-pane',
  templateUrl: './action-item-pane.component.html',
  styleUrls: ['./action-item-pane.component.scss']
})
export class ActionItemPaneComponent implements OnInit {
  @Output() public closePane = new EventEmitter<boolean>();
  @Input() data: any;
  formName: string;
  id: number;
  isActionItemPane: boolean;
  name: string;
  parentEntityId: string;
  isConfigDisabled: Boolean;
  title: string = "";
  subTitle;
  initialLoad = false;
  loader = false;
  isFormReset = false;
  formSubmitUrl: string;
  isRestrictToOne: boolean = false;
  restrictMsg: string;
  fields: any[] = [];
  form: UntypedFormGroup;
  isSave = false;
  isUpdate = false;
  formMeta = {};
  addMore: string = "";
  successSnackbarMessage?: SnackBarMessage;
  errorSnackbarMessage?: SnackBarMessage;
  isSavePressed: boolean;
  previousValues: {} = {};
  currentValues: {} = {};
  disabled = false;
  fieldsData;
  customFields;
  addFieldsBasedOnValues;
  hasUploadComponent: boolean = false;
  uploadFormGroup: string = '';
  hasAdditionalFields = false;
  addActionItemMetaData;
  isActionItemField = false;
  isStateOpen = true;
  isDetailsStateOpen = true;
  isAnotherTab = false;
  parentEntityData = [];
  tabs = [];
  tab;
  isAnotherButton = false;
  buttonTitle;
  editEntityName;
  saved = false;
  permission: string;
  formValid = true;
  index: any;
  previousId = 0;

  constructor(private dataShare: DataShareService,
    private fieldCS: FieldControlService,
    private api: ApiService,
    private cdr: ChangeDetectorRef,
    private utilService: UtilsService,
    private el: ElementRef) {
      this.dataShare.getDocumentUploadIndex().subscribe(index => {
        this.index = index;
      });
    }

  // Initialize an empty form and global add button toggle listner
  ngOnInit() {
    if (this.data?.data) {
      this.formName = this.data.data['key'];
      this.id = this.data.data['id'];
      this.name = this.data.data['name'];
      this.isConfigDisabled = this.data.data['isConfigDisabled'];
    }
    this.isActionItemPane = this.data['isActionItemPane'] ? this.data['isActionItemPane'] : null;
    this.form = this.fieldCS.toFormGroup([]);
    this.initialLoad = false;
    this.dataShare.setLoaderState({ loading: true, loaderPosition: 85 });
    this.loader = false;
    this.formName = this.formName;
    this.getFormConfigurations(this.formName);
    this.dataShare.getPermission().subscribe(permission => {
      permission ? this.permission = permission : '';
    });
  }

  ngAfterViewChecked() {
    this.checkForCustomFields();
    this.checkForActionItemData();
  }

  getFormConfigurations(formName): void {
    firstValueFrom(this.api.getFormGroupConfiguration(formName)).then(result => {
      this.loadForm(result.results);
    },(error) => {
      this.utilService.setErrors(error);
    });
  }

  loadForm(formData) {
    formData.forEach(fields => {
      if (!this.initialLoad) {
        this.initialLoad = true;
        if (this.id === undefined || this.id === null) {
          this.loader = true;
          this.dataShare.setLoaderState({ loading: false });
        }
        this.title = fields.title;
      }
      if (fields.isMainForm) {
        this.formSubmitUrl = fields.url;
        this.isSave = fields.isSave;
        this.isUpdate = fields.isUpdate;
        this.formMeta = fields.meta;
        this.successSnackbarMessage = fields.success_snackbar;
        this.errorSnackbarMessage = fields.error_snackbar;
      }
      if (fields.showAddMore) {
        this.addMore = fields.showAddMore;
      }

      // Check if edit
      if (this.formSubmitUrl && this.id && !this.isFormReset) {
        fields['fields'] = fields['fields'].filter(field => field['metaData'] && !field['metaData']['hiddenOnEdit']);
      }
      this.fields = this.fieldCS.toExistingFormFieldObjects(this.fields, fields['fields']);
      this.fields = this.fieldCS.setDisabledOnUpdate(this.fields, this.id ? true : false, this.permission);
      this.form = this.fieldCS.toExistingGroup(this.form, this.fields);
      this.getEditData();
    });
  }

  getEditData() {
    let dynamicFieldsKey = [];
    if (this.formSubmitUrl && this.id && !this.isFormReset) {
      let keys = this.fieldCS.getMetaKeys(this.fields).concat(this.fields.map(el => el.key));
      for (let i = 0; i < keys.length; i++) {
        if (this.previousValues.hasOwnProperty(keys[i])) {
          dynamicFieldsKey.push(keys[i]);
          delete keys[i];
        }
      }
      keys = keys.filter(el => !(el in dynamicFieldsKey));
      if (this.fields.some(el => el['metaData'].hasOwnProperty('isCustomField'))) {
        keys.push('customFields');
      }
      const params = {
        "fields": keys.join(","),
        "depth": 1
      };
      this.dataShare.setLoaderState({ loading: true, loaderPosition: 85 });
      this.loader = false;
      this.form['isEditForm'] = true;
      this.form['recordId'] = this.id;
      this.api.getBaseURL(this.formSubmitUrl.concat(this.id.toString(), "/?", this.api.toQueryParams(params))).subscribe({ next: result => {
        // Append custom fields to results
        if (result.hasOwnProperty('customFields')) {
          Object.assign(result, result['customFields']);
          delete result['customFields'];
        }
        this.fieldsData = result;
        let formFields = this.fieldCS.populateValuesToFormFields(this.fields, result);
        this.fields = this.fieldCS.toFormFieldObjects(formFields);
        setTimeout(() => {
          this.fieldCS.setValueToFormControl(this.form, this.fields, result);
        }, 500);
        setTimeout(() => {
          this.dataShare.setLoaderState({ loading: false });
          this.loader = true;
        }, 1200);
      }, error: error => {
        this.utilService.setErrors(error);
      }});
    }
  }

  checkForCustomFields() {
    this.addActionItemMetaData = this.fields.filter(field => { if (field.metaData && field.metaData['hasActionItemMetaData']) { return field; } });
    if (this.addActionItemMetaData && this.addActionItemMetaData.length > 0) {
      this.isActionItemField = true;
    }
  }

  
  close() {
    this.closePane.emit(true);
  }

  dialogToClose() {
    this.dataShare.showDialogBox({
      icon: "icon2-warning",
      title: "Discard",
      message: "Are you sure you want to discard changes?",
      actions: [
        {
          text: "Cancel",
          class: "btn btn-light btn-lg sbh-14 d-color mr-2",
          onClick: () => { }
        }, {
          text: "Discard",
          class: "btn btn-primary sbh-14 btn-lg",
          onClick: () => {
            this.close();
          }
        }
      ]
    });
  }

  reset() {
    this.form = this.fieldCS.toFormGroup([]);
    this.fields = [];
    this.isFormReset = true;
    this.isActionItemField = false;
    this.parentEntityData = [];
    this.getFormConfigurations(this.formName);
  }

  scrollTo(el: Element): void {
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  onSubmit() { 
    let filteredObjects = Object.keys(this.form.controls).filter(control_name=>this.form.controls[control_name]['status']=='INVALID');
    if(filteredObjects.length>0){
      filteredObjects.forEach(element => {
        this.form.controls[element].markAsTouched();
      });
      const firstElementWithError = this.el.nativeElement.querySelector('#'+filteredObjects[0]);
      this.scrollTo(firstElementWithError);
      return;
    }

    if (this.form.valid && this.formValid) {
      this.disabled = true;
      this.dataShare.setLoaderState({ loading: true, loaderPosition: 85 });
      let values;
      let patchData;
      if (this.id) {
        let changedFields = [];
        let disabledfields = [];
        Object.keys(this.form.getRawValue()).forEach(element => {
          if (this.form.controls[element].touched || this.form.controls[element].dirty) {
            changedFields.push(this.fields.find(el => el.key === element));
          } else if (this.form.controls[element].disabled) {
            disabledfields.push(element);
            changedFields.push(this.fields.find(el => el.key === element));
          }
        });
        disabledfields.forEach((element, index) => {
          const findIndex = changedFields.findIndex(el => el.key === element);
          const meta = changedFields[findIndex]['metaData'];
          const metaDisabled = ['disabledOnUpdate', 'lookUp', 'disabled'];
          if (!metaDisabled.some(el => meta.hasOwnProperty(el))) {
            changedFields.splice(findIndex, 1);
          }
        });
        values = this.fieldCS.toValues(changedFields, this.form.getRawValue());
        patchData = this.fieldCS.toFormDataFromJSON(values);
      } else {
        values = this.fieldCS.toValues(this.fields, this.form.getRawValue());
        patchData = this.fieldCS.toFormDataFromJSON(values);
      }

      if (this.id) {
        this.api.patchFormDataBaseURL(this.formSubmitUrl, this.id, patchData).subscribe({ next: result => {
          this.showSnackBar(this.successSnackbarMessage);
          this.dataShare.setPageReload(true);
          this.saved = true;
          this.close();
          this.reset();
          this.disabled = false;
          this.dataShare.setLoaderState({ loading: false });
          this.cdr.detectChanges();
        }, error: error => {
          this.utilService.setErrors(error,this.title);
          this.disabled = false;
          this.dataShare.setLoaderState({ loading: false });
          this.showSnackBar(this.errorSnackbarMessage);
        }});
      } else {
        this.api.postFormDataBaseURL(this.formSubmitUrl, patchData).subscribe({ next: result => {
          this.showSnackBar(this.successSnackbarMessage);
          if (this.isSavePressed) {
            this.dataShare.setPageReload(true);
            this.saved = true;
            this.isSavePressed = false;
          } else {
            this.close();
          }
          this.reset();
          this.disabled = false;
          this.dataShare.setLoaderState({ loading: false });
          this.dataShare.setPageReload(true);
          this.cdr.detectChanges();
        }, error: error => {
          this.utilService.setErrors(error, this.title);
          this.disabled = false;
          this.dataShare.setLoaderState({ loading: false });
        }});
      }
    }
  }

  showSnackBar(message: SnackBarMessage) {
    this.utilService.setToast(message.message, 'error', { iconClass: message.icon_class, timeout: message.time_out });
  }

  getEntityData(id) {
    this.form['editEntityId'] = id;
    this.parentEntityData = [];
    this.api.getBaseURL('core/dsrmeeting/?id=' + id + '&fields=salesPerson,advertiser__name,brand__name,meetingType__name,meetingDateTime,responseType__name&depth=2').subscribe({ next: res => {
      if (res && res.results && res.results[0]) {
        Object.keys(res.results[0]).forEach(el => {
          let data;
          if (res.results[0][el]) {
            if (typeof (res.results[0][el]) === 'object') {
              if (res.results[0][el].hasOwnProperty('name')) {
                data = { "name": el.replace(/([A-Z])/g, " $1"), "value": res.results[0][el].name };
              } else if (res.results[0][el].hasOwnProperty('user')) {
                data = { "name": el.replace(/([A-Z])/g, " $1"), "value": res.results[0][el].user['username'] };
              }
            } else {
              if (res.results[0][el].includes('T')) {
                res.results[0][el] = res.results[0][el].split('T')[0];
                data = { "name": el.replace(/([A-Z])/g, " $1"), "value": format(new Date(res.results[0][el]), "dd MMM' 'yy'") };
              }
            }
          }
          this.parentEntityData.push(data);
        });
      }
    }, error: error => {
      this.utilService.setErrors(error);
    }});
  }

  checkForActionItemData() {
    if (this.addActionItemMetaData && this.addActionItemMetaData.length > 0) {
      this.addActionItemMetaData.forEach(res => {
        res['isActionItemField'] = true;
        if (res && res['key']) {
          if (this.form && this.form.controls[res['key']]) {
            this.form.controls[res['key']].valueChanges.subscribe(value => {
              if (value) {
                if (value['id']) {
                  if (this.previousId !== value['id']) {
                    this.getEntityData(value['id']);
                    this.previousId = value['id'];
                  } else {
                    this.previousId = value['id'];
                  }
                } else {
                  this.previousId = value['id'];
                  this.parentEntityData = [];
                }
              }
            });
          }
        }
      });
      this.cdr.detectChanges();
    }
  }

  toggleChevron($event) {
    this.isStateOpen = $event;
  }

  toggleDetailsChevron($event) {
    this.isDetailsStateOpen = $event;
  }

  trackByFn(index, field) {
    return field.key;
  }
}
