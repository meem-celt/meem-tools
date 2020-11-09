import { Component, OnInit, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FieldControlService } from '../../../shared-module/custom-forms/_service/field-control.service';
import { Utility } from '../../../_helper/utils';

@Component({
  selector: 'app-wizard-form-pane',
  templateUrl: './wizard-form-pane.component.html',
  styleUrls: ['./wizard-form-pane.component.scss']
})
export class WizardFormPaneComponent implements OnInit {

  form: FormGroup;

  @Input() public name;
  @Input() public formFields;

  constructor(
    private fieldCS: FieldControlService,
  ) {
    this.form = this.fieldCS.toFormGroup([]);
  }

  ngOnChanges(changes) {
    this.name = Utility.camelCaseToSentenceCase(changes.name.currentValue);
  }

  ngOnInit(): void {
  }

}
