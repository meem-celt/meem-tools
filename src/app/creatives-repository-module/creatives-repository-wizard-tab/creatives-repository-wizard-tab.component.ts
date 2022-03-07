import { Component, Input, SimpleChanges } from '@angular/core';
import { FormArray } from '@angular/forms'
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-creatives-repository-wizard-tab',
  templateUrl: './creatives-repository-wizard-tab.component.html',
  styleUrls: ['./creatives-repository-wizard-tab.component.scss']
})
export class CreativesRepositoryWizardTabComponent {

  @Input() form;
  @Input() activeFileIndex = 0;
  @Input() formFields;
  @Input() files = [];
  @Input() tabs = [];
  @Input() resetToMainTab: boolean = false;
  @Input() hide: boolean = false;
  @Input() creativeTypes: any;
  @Input() creativeFileFormats: any;

  tab = "mainTab";
  formArrayName = "trackers";
  array: FormArray;

  constructor(
    private service: ApiService,
    private fieldCS: FieldControlService
  ) { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes && changes.form && changes.form.currentValue !== undefined) {
      this.array = new FormArray([]);
      if (!this.form.get(this.formArrayName) && this.formArrayName) {
        this.form.addControl(this.formArrayName, this.array);
        this.addItem();
      }
    }
    if (changes && changes.resetToMainTab && changes.resetToMainTab.currentValue !== undefined) {
      this.tab = "mainTab";
    }
  }


  addItem() {
    this.array = this.form.get(this.formArrayName) as FormArray;
    if (this.formFields) {
      let formFields = this.formFields.filter(field => field.metaData['tab'] === "trackers");

      // Set ID as null for new trackers
      let id = formFields.find(item => item.key === "id");
      if(id) {
        id.value = null;
      }
      
      this.array.push(this.fieldCS.toFormGroup(formFields));
    }
  }

  deleteItem(index) {
    this.array = this.form.get(this.formArrayName) as FormArray;
    this.service.deleteVPOMSAdTracker(this.array.controls[index]['controls']['id']['value']).subscribe(result => {
      return result;
    })
    // Remove from UI.
    this.array.removeAt(index);
  }
}