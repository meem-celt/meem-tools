import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { FieldControlService } from '../../custom-forms/_service/field-control.service';

@Component({
  selector: 'app-wizard-form-pane',
  templateUrl: './wizard-form-pane.component.html',
  styleUrls: ['./wizard-form-pane.component.scss']
})
export class WizardFormPaneComponent {

  form: FormGroup;
  formValid: boolean = false;
  nextClicked: boolean = false;
  isUpdate: boolean = false;

  @Input() public name;
  @Input() public id;
  @Input() public index;
  @Input() public first: boolean;
  @Input() public last: boolean;
  @Input() public controlType: string;
  @Input() public displayData;
  @Input() public disable: boolean;
  @Input() public isDuplicateData: boolean;
  @Output() public tabChanged = new EventEmitter<String>();
  preset = 'LineItemTargetingPreset';
  page: string;
  isReset = false;
  isAction = true;
  isProcessing = false;
  leadType = 'direct';

  constructor(private dataShare: DataShareService, private fieldCS: FieldControlService) {
    this.page = DatatableConfig.LINE_ITEM_DETAIL;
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
    if (changes && changes.disable && changes.disable.currentValue !== changes.disable.previousValue) {
      this.disable = changes.disable.currentValue;
    }
  }

  setValidation(status) {
    this.formValid = status;
  }

  handleTabChanged(dir) {
    this.isProcessing = true;
    if (dir === 'r') {
      this.nextClicked = true;
    } else {
      this.nextClicked = false;
    }
    setTimeout(() => {
      this.isProcessing = false;
    }, 750);
    this.tabChanged.emit(dir);
  }

  setLeadType(event: string) {
    this.leadType = event;
  }
}