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
  isUpdate: boolean = false;

  @Input() public name;
  @Input() public first: boolean;
  @Input() public last:boolean;
  @Input() public controlType: string;
  @Input() public displayData;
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
    } else {
      this.nextClicked = false;
      this.dataShare.setWizardRightClick(false);
    }
  }

  ngOnChanges(changes) {
    if (changes && changes.displayData && Object.entries(changes.displayData.currentValue).length > 0)  {
      this.isUpdate = true;
    }
  }

  ngOnInit(): void {
  }

}
