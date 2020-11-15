import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'app-wizard-form-pane',
  templateUrl: './wizard-form-pane.component.html',
  styleUrls: ['./wizard-form-pane.component.scss']
})
export class WizardFormPaneComponent implements OnInit {

  form: FormGroup;

  @Input() public name;
  @Input() public controlType: string;
  @Output() public tabChanged = new EventEmitter<String>();

  constructor(
  ) {
  }

  handleTabChanged(dir) {
    this.tabChanged.emit(dir);
  }

  ngOnInit(): void {
  }

}
