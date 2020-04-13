import { Component, OnInit, Output, EventEmitter, ChangeDetectorRef } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { BaseInputField } from 'src/app/shared-module/custom-forms/base-input-field';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { MultiSelectCheckBoxOptionField } from 'src/app/shared-module/custom-forms/multi-select-checkbox-options/multi-select-checkbox-option';
import { ApiService } from 'src/app/_services/api.service';
import { format, subMonths, addMonths, startOfMonth, endOfMonth } from 'date-fns';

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
    // switch(event) {
    //   case('overall'):
    //     this.overallGraph(this.currentMidDate);
    //     break;
    //   case('salesPerson'):
    //     this.loadSalesPersonForm();
    //     break;
    //   case('advertiser'):
    //     break;
    //   case('agency'):
    //     break;
    // }
  }

  loadData(event) {
    const date = event.date;
    this.previousAction = event.action;
    if (addMonths(date, this.expand ? 14 : 7) > new Date()) {
      this.nextMidDate = null;
    } else {
      this.nextMidDate = addMonths(date, this.expand ? 14 : 7);
    }
    this.previousMidDate = subMonths(date, this.expand ? 14 : 7);
    this.overallGraph(date);
  }

  

  getName(name) {
    console.log(name);
      if (name.length >  30) {
        return name.substring(0, 25).concat('...', name.substring(name.length -3, name.length));
      }
      return name;
  }

  loadGraph() {
    const data = this.dropDownForm.controls['username'].value;
    if (data.length > 1) {
      this.username = 'Multiple';
    } else {
      this.username = this.getName(data[0].name);
    }

    switch(this.targetBy.value) {
      case('overall'):
        this.overallGraph(this.currentMidDate);
        break;
      case('salesPerson'):
        this.loadSalesPerson();
        break;
      case('advertiser'):
        break;
      case('agency'):
        break;
    }
  }

  finalDataToGraph(data) {
    const remaning = (this.expand ? 15 : 7) - data.length;
    if (remaning !== 0) {
      if(this.previousAction === 'left') {
        this.previousMidDate = null;
        for (let i=0; i < remaning; i++ ) {
          const t = {
            month: i,
            label: i.toString() + "empty",
            target: 0,
            booked: 0,
            delivered: 0
          };
          data.splice(0, 0, t);
        }
      } else {
        for (let i=0; i < remaning; i++ ) {
          const t = {
            month: i,
            label: i.toString() + "empty",
            target: 0,
            booked: 0,
            delivered: 0
          };
          data.push(t);
        }
        this.nextMidDate = null;
      }
    }
    
    this.data = data.reverse();
  }

  getOverallDates(month) {
    const start_date = subMonths(new Date(month), this.expand ? 12 : 4);
    const end_date = addMonths(new Date(month), this.expand ? 3 : 3);
    return {
      "start_date": format(start_date, 'yyyy-MM-dd'),
      "end_date": format(end_date, 'yyyy-MM-dd')
    }
  }

  overallGraph(date) {
    this.currentMidDate = date;
    let params = {
        "report_parameters": {
        'time_dimension': "monthly",
        "date_range" : this.getOverallDates(date),
        "metrics": [
          "bookedRevenue",
          "deliveredRevenue",
          "target"
        ],
        "order_by": [
            {
                "field_name": "monthly"
            }
        ]
      }
    };
    const url = "core/salesPersonMetrics/metrics/";
    this.api.postBaseURL(url, params).subscribe(result => {
      let temp = [];
      result.forEach(element => {
        const date = new Date(element.monthly);
        const t = {
          month: 'May',
          label: format(date, "MMM '''").concat(format(date, 'yy')),
          target: element.target__sum,
          booked: element.bookedRevenue__sum,
          delivered: element.deliveredRevenue__sum
        }
        temp.push(t);
      });
      this.finalDataToGraph(temp);
    });
  }

  loadSalesPersonForm() {
    this.dropdownField= [
      new MultiSelectCheckBoxOptionField({
        key: 'username',
        label: 'USERNAME',
        url: 'core/salesPerson/?fields=id,name&',
        placeHolder: 'username',
        options: {'id': 0, 'name': 'All'}
      })
    ];
    this.dropDownForm = this.fieldCS.toFormGroup(this.dropdownField);
    this.loadSalesPerson();
  }

  loadSalesPerson() {
    this.currentMonth = false;
    console.log(this.currentMonth);
    if (this.currentMonth) {
      this.callSalesPersonCurrentMonthAPI();
    } else {
      this.currentMidDate = new Date();
      this.callSalesPersonAPI(this.currentMidDate)
    }
  }

  getSalePersonDimensionFilter(params) {
    if (this.dropDownForm.controls['username'] && this.dropDownForm.controls['username'].value) {
      let val = this.dropDownForm.controls['username'].value;
      if (val.findIndex(x => x.id===0) === -1) {
        let temp = [];
        val.forEach(ele => {
          temp.push({
            "field": "salesPerson__user__id",
            "value": ele.id,
            "operator_string": "=",
            "include": true
          });
        });
        return params['dimension_filters'] = [
          {
            "filters": temp,
            "operator_string": "or"
          }
        ];
      } else {
        return params;
      }
    }
  }

  callSalesPersonCurrentMonthAPI() {
    let params = {
      "report_parameters": {
        "date_range" : {
          'start_date': format(startOfMonth(new Date()), 'yyyy-MM-dd'),
          'end_date': format(endOfMonth(new Date()), 'yyyy-MM-dd')
        },
        "metrics": [
          "bookedRevenue",
          "deliveredRevenue",
          "target"
        ],
        "dimensions": [
          "salesPerson__user__username"
        ]
      }
    };
    params = this.getSalePersonDimensionFilter(params);
    
    
    const url = "core/salesPersonMetrics/metrics/";
    this.api.postBaseURL(url, params).subscribe(result => {
      let temp = [];
      result.forEach(element => {
        const t = {
          month: 'May',
          label: element.salesPerson__user__username,
          target: element.target__sum,
          booked: element.bookedRevenue__sum,
          delivered: element.deliveredRevenue__sum
        }
        temp.push(t);
      });
      this.finalDataToGraph(temp);
    });
  }

  callSalesPersonAPI(date) {
    let params = {
      "report_parameters": {
        'time_dimension': "monthly",
        "date_range" : this.getOverallDates(date),
        "metrics": [
          "bookedRevenue",
          "deliveredRevenue",
          "target"
        ],
        "order_by": [
            {
                "field_name": "monthly"
            }
        ]
      }
    };
    params = this.getSalePersonDimensionFilter(params);

    const url = "core/salesPersonMetrics/metrics/";
    this.api.postBaseURL(url, params).subscribe(result => {
      let temp = [];
      result.forEach(element => {
        const date = new Date(element.monthly);
        const t = {
          month: 'May',
          label: format(date, "MMM '''").concat(format(date, 'yy')),
          target: element.target__sum,
          booked: element.bookedRevenue__sum,
          delivered: element.deliveredRevenue__sum
        }
        temp.push(t);
      });
      this.finalDataToGraph(temp);
    });
  }
}

export class RevenueGraphData {
  target: number;
  delivered: number;
  booked: number;
  label: string;

}
