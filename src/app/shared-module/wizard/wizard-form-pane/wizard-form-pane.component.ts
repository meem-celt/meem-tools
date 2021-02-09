import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-wizard-form-pane',
  templateUrl: './wizard-form-pane.component.html',
  styleUrls: ['./wizard-form-pane.component.scss']
})
export class WizardFormPaneComponent  {

  form: FormGroup;
  formValid: boolean = false;
  nextClicked: boolean = false;
  isUpdate: boolean = false;

  @Input() public name;
  @Input() public id;
  @Input() public index;
  @Input() public first: boolean;
  @Input() public last:boolean;
  @Input() public controlType: string;
  @Input() public displayData;
  @Output() public tabChanged = new EventEmitter<String>();

  constructor(
    private dataShare: DataShareService
  ) {
  }

  ngOnChanges(changes) {
    if (changes && changes.index && changes.index.currentValue !== changes.index.previousValue) {
      this.index = changes.index.currentValue;
    }
    if (changes && changes.displayData && changes.displayData.currentValue['customDisplayData'] === true) {
      this.isUpdate = true;
    } else {
      this.isUpdate = false;
    }
  }

  setValidation(status) {
    this.formValid = status;
  }

  handleTabChanged(dir) {
    if (dir === 'r') {
      this.nextClicked = true;
    } else {
      this.nextClicked = false;
    }
    this.tabChanged.emit(dir);
  }
}