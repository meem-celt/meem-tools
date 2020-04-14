import { Component, Output, EventEmitter } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { BaseInputField } from 'src/app/shared-module/custom-forms/base-input-field';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';
import { subMonths } from 'date-fns';

@Component({
  selector: 'app-revenue',
  templateUrl: './revenue.component.html',
  styleUrls: ['./revenue.component.scss']
})
export class RevenueComponent {
  @Output() public expandGraph = new EventEmitter<boolean>();
  data: RevenueGraphData[]; 
  targetBy = new FormControl('');
  dropDownOpen = false;
  username = 'All';
  expand: boolean = false;
  currentMonth = true;
  currentMidDate = new Date();
  previousMidDate = subMonths(new Date(), 7);
  nextMidDate = null;
  previousAction: String;
  dropDownForm: FormGroup;
  dropdownField: BaseInputField<any>[];
  activeTarget: string;

  constructor(private fieldCS: FieldControlService,
    private api: ApiService) {
    this.targetBy.valueChanges.subscribe(result => {
      this.target(result);
    });
    this.targetBy.setValue('salesPerson');
  }

  toggleExpand() {
    this.expand = !this.expand;
    this.expandGraph.emit(this.expand);
    this.activeTarget = '';
    this.target(this.targetBy.value);
  }

  target(event) {
    this.activeTarget = event;
  }
}

export class RevenueGraphData {
  target: number;
  delivered: number;
  booked: number;
  label: string;

}
