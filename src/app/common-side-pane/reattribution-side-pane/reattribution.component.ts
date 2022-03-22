import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-reattribution',
  templateUrl: './reattribution.component.html',
  styleUrls: ['./reattribution.component.scss']
})
export class ReattributionComponent {
  @Input() data: any;
  @Input() expandSidePane: boolean;
  @Output() public closePane = new EventEmitter<boolean>();

  fields: any[] = [];
  form: FormGroup;
  loaded: boolean = false;
  isSave: boolean = true;
  orgOption = "default";
  formName: string;
  constructor(public utilService: UtilsService,
    private fieldCS: FieldControlService,
    private api: ApiService,
    public dataShare: DataShareService) { 
      this.form = this.fieldCS.toFormGroup([]);
    }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.hasOwnProperty('data') && changes.data.currentValue) {
      this.dataShare.setLoaderState({ loading: true, loaderPosition: this.expandSidePane ? 80 : 85 });
      this.formName = changes.data.currentValue.formName;
      this.getFormConfigurations(this.formName);
    }
  }

  getFormConfigurations(formName): void {
    this.api.getFormGroupConfiguration(formName).subscribe(result => {
      this.loadForm(result.results);
    }, (error) => {
      this.utilService.setErrors(error);
    });
  }

  onSubmit() {
  }

  loadForm(formData) {
    formData.forEach(fields => {
      this.fields = this.fieldCS.toExistingFormFieldObjects(this.fields, fields['fields']);
      this.form = this.fieldCS.toExistingGroup(this.form, this.fields);
      this.loaded = true;
      this.dataShare.setLoaderState({ loading: false });
    });
  }

  reset() {
    this.form = this.fieldCS.toFormGroup([]);
    this.fields = [];
    this.orgOption = "default";
    this.dataShare.setLoaderState({ loading: true, loaderPosition: this.expandSidePane ? 80 : 85 });
    this.loaded = false;
    this.getFormConfigurations(this.formName);
  }

  radioChange(event) {
    this.orgOption =  event.name.includes('Default') ? 'default' : event.name.includes('Custom') ? 'custom' :'';
  }

  closeNav() {
    this.closePane.emit(false);
  }
}
