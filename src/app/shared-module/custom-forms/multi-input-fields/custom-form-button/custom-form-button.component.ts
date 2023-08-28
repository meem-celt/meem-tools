import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { takeUntil } from 'rxjs';
import { SimpleBulkOperationService } from 'src/app/wizard-module/_service/simple-bulk-operation.service';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { FieldControlService } from '../../_service/field-control.service';

@Component({
  selector: 'app-custom-form-button',
  templateUrl: './custom-form-button.component.html'
})
export class CustomFormButtonComponent implements OnInit, OnDestroy {
  private stopper: EventEmitter<void> = new EventEmitter<void>();
  @Input() form: UntypedFormGroup;
  @Input() id: any;
  @Input() data: any;
  @Input() fields: any;
  @Input() formArray: any;
  @Input() currentIndex: number;
  @Output() reload = new EventEmitter<boolean>();
  permission: string;
  isUpdating: boolean = false;
  buttonMetaData = {};

  constructor(private api: ApiService, private utilsService: UtilsService, private dataShare: DataShareService,
    private simpleBulkService: SimpleBulkOperationService, private fieldCS: FieldControlService) { }

  ngOnInit(): void {
    this.dataShare.getPermission().subscribe(permission => {
      permission ? this.permission = permission : '';
    });
    this.buttonMetaData = this.fields.metaData?.['updateButtonMeta'] ?? this.fields.metaData;
  }

  getProcessedData(arrayField) {
    let processedValue = this.fieldCS.toValues([this.fields], { [arrayField]: [this.form.getRawValue()] }, this.form['isEditForm']);
    processedValue = this.fieldCS.setCustomFieldsData(processedValue, [this.fields]);
    if (this.buttonMetaData?.['sessionStorageKey'] && processedValue?.[arrayField] && Array.isArray(processedValue[arrayField])) {
      const sessionStorageRes = JSON.parse(sessionStorage.getItem(this.buttonMetaData['sessionStorageKey']));
      sessionStorageRes ? processedValue[arrayField][0] = { ...processedValue[arrayField][0], ...{ [this.buttonMetaData['sessionStorageKey']]: sessionStorageRes } } : '';
    }
    return processedValue?.[arrayField] && Array.isArray(processedValue[arrayField]) ? processedValue[arrayField][0] : {};
  }

  setToaster(type) {
    let message = (type === 'success' && this.buttonMetaData?.['success']) ? this.buttonMetaData?.['success'] : this.buttonMetaData?.['error'];
    if (type === 'success' && this.buttonMetaData?.['createSuccessText'] && this.buttonMetaData?.['updateSuccessText']) {
      message = !this.id ? this.buttonMetaData['createSuccessText'] : this.buttonMetaData?.['updateSuccessText'];
    }
    if (type === 'error' && this.buttonMetaData?.['createFailText'] && this.buttonMetaData?.['updateFailText']) {
      message = !this.id ? this.buttonMetaData['createFailText'] : this.buttonMetaData?.['updateFailText'];
    }
    type === 'success' ? this.utilsService.setToasterHTML('success', message, 'close') : this.utilsService.setToasterHTML('warning', message);
  }

  action() {
    if (this.buttonMetaData?.['checkForValidation']) {
      const validationPayloadArr = this.simpleBulkService.checkForValidation(this.formArray.value, this.buttonMetaData);
      if (validationPayloadArr?.isPayloadHasError) {
        this.simpleBulkService.setErrorsForMultiInputFields(validationPayloadArr.finalPayload, this.formArray, this.buttonMetaData);
        return;
      }
    }
    let url = this.buttonMetaData?.['url'];
    const finalPayload = this.buttonMetaData?.['arrayField'] ? this.getProcessedData(this.buttonMetaData['arrayField']) : this.data;
    const requestType = this.id ? this.api.patchBaseURL(url, this.id, finalPayload) : this.api.postBaseURL(url, finalPayload);
    if (this.form.valid && url) {
      this.isUpdating = true;
      this.buttonMetaData?.['setLoader'] ? this.dataShare.setLoaderState({ loading: true, loaderPosition: 50 }) : '';
      requestType.pipe(takeUntil(this.stopper)).subscribe({
        next: res => {
          this.isUpdating = false;
          this.dataShare.setLoaderState({ loading: false });
          if (res) {
            let setValueKeys = this.buttonMetaData?.['ignoreKeys'] ? Object.keys(this.data).filter((item: string) => !this.buttonMetaData['ignoreKeys'].includes(item)) : this.buttonMetaData?.['updateFieldsAfterSubmit'] ? Object.keys(this.data).filter((item: string) => this.buttonMetaData['updateFieldsAfterSubmit'].includes(item)) : [];
            this.buttonMetaData?.['ignoreKeys'] ? this.form.reset() : '';
            setValueKeys.forEach((key: string) => this.form.patchValue({ [key]: res?.[key] }));
            if (this.buttonMetaData?.["customValues"]) {
              Object.entries(this.buttonMetaData?.["customValues"]).forEach((field: any) => this.form.patchValue({ [field[0]]: [field[1]] }))
            }
            this.setToaster('success');
          }
        }, error: (err: any) => {
          this.isUpdating = false;
          this.dataShare.setLoaderState({ loading: false });
          this.setToaster('error');
          if (+err.status == 400 && Object.keys(err?.error || {}).length) {
            if (this.buttonMetaData?.['setErrorsForMultiInputFields']) {
              err.error['index'] = this.currentIndex;
              this.simpleBulkService.setErrorsForMultiInputFields([err.error], this.formArray, this.buttonMetaData);
            } else {
              let fields = Object.entries(err?.error || {});
              fields.forEach((field: any) => {
                this.form.controls?.[field[0]]?.setErrors({ 'customError': [field[1]] });
              });
            }
          }
        }
      });
    }
  }

  ngOnDestroy() {
    this.stopper.next();
    this.stopper.complete();
  }

}
