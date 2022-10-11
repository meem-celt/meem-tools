import { Component, Output, EventEmitter, ChangeDetectorRef } from '@angular/core';
import { UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { BaseInputField } from 'src/app/shared-module/custom-forms/base-input.field';
import { subMonths } from 'date-fns/esm';
import { topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';

@Component({
  selector: 'app-revenue',
  templateUrl: './revenue.component.html',
  styleUrls: ['./revenue.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class RevenueComponent {
  @Output() public expandGraph = new EventEmitter<boolean>();
  data: RevenueGraphData[]; 
  targetBy = new UntypedFormControl('');
  dropDownOpen = false;
  username = 'All';
  expand: boolean = false;
  currentMonth = true;
  currentMidDate = new Date();
  previousMidDate = subMonths(new Date(), 7);
  nextMidDate = null;
  previousAction: String;
  dropDownForm: UntypedFormGroup;
  dropdownField: BaseInputField<any>[];
  activeTarget: string;
  emptyString = '';
  loaded = false;

  constructor(private cdr: ChangeDetectorRef) {
    this.targetBy.valueChanges.subscribe(result => {
      this.target(result);
    });
    this.targetBy.setValue('overall');
  }

  ngAfterViewInit() {
    setTimeout(res => {
      this.loaded = true;
      this.cdr.detectChanges();
    }, 500);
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