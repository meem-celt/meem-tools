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
  @Output() submitFormIndex = new EventEmitter<number>();
  permission: string;
  isUpdating: boolean = false;
  buttonMetaData = {};

  constructor(private api: ApiService, 
    private utilsService: UtilsService, 
    private dataShare: DataShareService) { }

  ngOnInit(): void {
    this.dataShare.getPermission().subscribe(permission => {
      permission ? this.permission = permission : '';
    });
    this.buttonMetaData = this.fields.metaData?.['updateButtonMeta'] ?? this.fields.metaData;
  }

  action() {
    if(this.buttonMetaData) {
      this.submitFormIndex.emit(this.currentIndex);
    } else {
      let ignoreKeys = this.fields?.['metaData']?.['ignoreKeys'];
      let url = this.fields?.['metaData']?.['url'];
      if (this.form.valid) {
        this.isUpdating = true;
        this.api.patchBaseURL(url, this.id, this.data).pipe(takeUntil(this.stopper)).subscribe({
          next: res => {
            this.isUpdating = false;
            if (res) {
              let setValueKeys = Object.keys(this.data).filter((item: string) => !ignoreKeys.includes(item));
              this.form.reset();
              setValueKeys.forEach((key: string) => this.form.patchValue({ [key]: res?.[key] }))
              if (this.fields?.["metaData"]?.["customValues"]) {
                Object.entries(this.fields?.["metaData"]?.["customValues"]).forEach((field: any) => this.form.patchValue({ [field[0]]: [field[1]] }))
              }
              this.utilsService.setToasterHTML('success', this.fields?.["metaData"]?.success, 'close');
            }
          }, error: (err: any) => {
            this.isUpdating = false;
            this.utilsService.setToasterHTML('warning', this.fields?.["metaData"]?.error);
            if (+err.status == 400 && Object.keys(err?.error || {}).length) {
              let fields = Object.entries(err?.error || {});
              fields.forEach((field: any) => {
                this.form.controls?.[field[0]]?.setErrors({ 'customError': [field[1]] });
              });
            }
          }
        });
      }
    }
  }

  ngOnDestroy() {
    this.stopper.next();
    this.stopper.complete();
  }

}
