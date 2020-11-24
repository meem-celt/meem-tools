import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-wizard-form-pane',
  templateUrl: './wizard-form-pane.component.html',
  styleUrls: ['./wizard-form-pane.component.scss']
})
export class WizardFormPaneComponent implements OnInit {

  form: FormGroup;
  nextClicked: boolean = false;

  @Input() public name;
  @Input() public first: boolean;
  @Input() public last:boolean;
  @Input() public controlType: string;
  @Output() public tabChanged = new EventEmitter<String>();

  constructor(
    private dataShare: DataShareService
  ) {
  }

  handleTabChanged(dir) {
    this.tabChanged.emit(dir);
    if (dir === 'r') {
      this.nextClicked = true;
      this.dataShare.setWizardRightClick(true);
    }
  }

  ngOnInit(): void {
  }

}
