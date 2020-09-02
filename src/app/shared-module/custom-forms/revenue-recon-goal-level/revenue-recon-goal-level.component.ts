import { Component, OnInit, Input, SimpleChanges } from '@angular/core';
import { FormGroup, FormArray, FormBuilder } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';
import { FieldControlService } from '../_service/field-control.service';
import { Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import * as uuid from 'uuid';

@Component({
  selector: 'app-revenue-recon-goal-level',
  templateUrl: './revenue-recon-goal-level.component.html',
  styleUrls: ['./revenue-recon-goal-level.component.scss']
})
export class RevenueReconGoalLevelComponent implements OnInit {
  isGoalStateOpen = true;
  isReconOptionsStateOpen = true;
  metaData = [];
  @Input() pageId;
  form_name = 'Goal Details Recon Revenue';
  recon_form_name = 'Recon Options';
  formFields: any[];
  form: FormGroup;
  reconForm: FormGroup;
  reconFormFields: any[];
  formJoin:FormGroup;
  isInvalid = false;
  array: FormArray;
  formArr = [];
  checkbox;
  overrideRevenueIdsArr = [];
  monthRange;
  locked = false;
  lockValue  = 'Unlocked';

  constructor(private service: ApiService, private fieldCS: FieldControlService, private fb: FormBuilder,
    private router : Router, private dataShare : DataShareService) {
    this.form = this.fieldCS.toFormGroup([]);
    this.reconForm = this.fieldCS.toFormGroup([]);
   }

  ngOnInit(): void {
    this.getReconForm();
    this.getReconOptionsForm();
    this.formJoin=new FormGroup({form1:this.form,form2:this.reconForm});
    if(this.router.url.includes('goalDetail')) {
        document.documentElement.style.setProperty('--height', '65vh');
    } else {
         document.documentElement.style.setProperty('--height', '60vh');
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.pageId && changes.pageId.currentValue) {
      this.getMetaData(this.pageId);
    }
  }

  getReconForm() {
    this.service.getFormGroupConfiguration(this.form_name).subscribe(result => {
      result.results.forEach((formConfig,index) => {
        const config = formConfig;
        this.formFields = this.fieldCS.toFormFieldObjects(config.fields);
        this.form = this.fieldCS.toExistingGroup(this.form, this.formFields);
        // console.log(this.form)
      });
    });
  }

  getReconOptionsForm(){
    this.service.getFormGroupConfiguration(this.recon_form_name).subscribe(result => {
      result.results.forEach((formConfig, index) => {
        const config = formConfig;
        this.reconFormFields = this.fieldCS.toFormFieldObjects(config.fields);
        this.reconForm = this.fieldCS.toExistingGroup(this.reconForm, this.reconFormFields);
        for (let i = 0; i < 3; i++) {
          let id = uuid.v4();
          let bookedRevenueOverrideId = uuid.v4();
          let deliveredRevenueOverrideId = uuid.v4();
          this.reconForm.addControl(id, this.fb.array([]));
          this.formArr.push({ 'id': id, 'data': this.reconForm.get(id)['controls']});
          this.overrideRevenueIdsArr.push({'bookedRevenueOverrideId' : bookedRevenueOverrideId, 'deliveredRevenueOverrideId' : deliveredRevenueOverrideId,
          'bookedRevenueChecked' : false, 'deliveredRevenueChecked' : false});
          this.array = this.reconForm.get(id) as FormArray;
          if (this.reconForm) {
         // this.reconForm.controls["reconDateRange"].setValue('2020-09-15,2020-10-22');
         this.reconForm.controls["reconDateRange"].setValue(`20 Aug'19 ,31 Aug'19`);
          this.reconForm.controls["reconDateRange"].disable();
          this.reconFormFields[0].disabled = true;
            this.array.push(this.fieldCS.toFormGroup(this.reconFormFields));
          }
        }
      });
      // console.log(this.formArr)
    });
  }

  toggleChevron($event){
    this.isGoalStateOpen = $event;
  }

  toggleChevronForRecon($event){
    this.isReconOptionsStateOpen = $event;
  }

  getMetaData(id) {
    this.service.getgoalMetadata(id).subscribe(result => {
      result.forEach(element => {
       if(element.name === 'Quantity Type' || element.name === 'Cost Type' ||
        element.name === 'Metric' || element.name === 'Goal Type' || element.name === 'Rate') {
          this.metaData.push(element);
        }
        if(element.name === 'START-END') {
          this.metaData.push(element);
          this.monthRange = element.value;
          if(this.monthRange) {
            let startDate = new Date(this.monthRange.split('-')[0]);
            let endDate = new Date(this.monthRange.split('-')[1]);
            // console.log(new Date(startDate));
            // console.log(new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0)) //last date of month
            // console.log(new Date(endDate.getFullYear(), endDate.getMonth(), 1))  //first date of month

            let differenceBtwMonths = (startDate.getTime() - endDate.getTime()) / 1000;
            differenceBtwMonths /= (60 * 60 * 24 * 7 * 4);
            // console.log(Math.abs(Math.round(differenceBtwMonths)));
          }
        }
      });
    },
    error => {this.metaData= [];
     // this.count = 0;
    });

    // this.service.getGoal(id.toString().concat('/get_pane_meta')).subscribe(result => {
    //   console.log(result)
    // });
  }

  onSubmit() {


  } 

  overrideRevenue(event,j,a) {
    if (event.target.checked) { 
      //  console.log(event.target.checked)
    } else {
      // console.log(event.target.checked)
    }

  }

  getLockColor() {
      if(this.locked) {
        this.lockValue = 'Locked';
        this.form.controls['roValue'].disable();
        return '#F40932';
      } else {
        this.lockValue  = 'Unlocked';
        this.form.controls['roValue'].enable();
        return '#19D27E'; 
      }
  }
}
