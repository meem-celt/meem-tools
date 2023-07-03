import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { takeUntil } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';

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
  @Output() reload = new EventEmitter<boolean>();
  permission: string;

  constructor(private api: ApiService, private utilsService: UtilsService, private dataShare: DataShareService) { }

  ngOnInit(): void {
    this.dataShare.getPermission().subscribe(permission => {
      permission ? this.permission = permission : '';
    })
  }

  action() {
    let ignoreKeys = this.fields?.["metaData"]?.["ignoreKeys"];
    let url = this.fields?.["metaData"]?.["url"];
    if (this.form.touched && !this.form.pristine && this.form.valid) {
      this.dataShare.setLoaderState({ loading: true });
      this.api.patchBaseURL(url, this.id, this.data).pipe(takeUntil(this.stopper)).subscribe({
        next: res => {
          this.dataShare.setLoaderState({ loading: false });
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
          this.dataShare.setLoaderState({ loading: false });
          this.utilsService.setToasterHTML('warning', this.fields?.["metaData"]?.error);
          if (+err.status == 400 && Object.keys(err?.error || {}).length) {
            let fields = Object.entries(err?.error || {});
            fields.forEach((field: any) => {
              this.form.controls?.[field[0]]?.setErrors({ 'customError': [field[1]] });
            })
          }
        }
      })
    }
  }

  ngOnDestroy() {
    this.stopper.next();
    this.stopper.complete();
  }

}
