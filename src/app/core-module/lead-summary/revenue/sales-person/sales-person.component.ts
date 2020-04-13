import { Component, OnInit, OnChanges, SimpleChanges, Input } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { RevenueGraphData } from '../revenue.component';
import { subMonths, format, startOfMonth, endOfMonth, addMonths } from 'date-fns';
import { FormGroup } from '@angular/forms';
import { BaseInputField } from 'src/app/shared-module/custom-forms/base-input-field';
import { MultiSelectCheckBoxOptionField } from 'src/app/shared-module/custom-forms/multi-select-checkbox-options/multi-select-checkbox-option';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';

@Component({
  selector: 'app-sales-person',
  templateUrl: './sales-person.component.html',
  styleUrls: ['./sales-person.component.scss']
})
export class SalesPersonComponent implements OnChanges {
  @Input() expand: boolean;

  dropDownOpen = false;
  username = 'All';
  dropDownForm: FormGroup;
  dropdownField: BaseInputField<any>[];
  
  data: RevenueGraphData[]; 
  currentMonth = false;
  currentMidDate: Date | number = new Date();
  previousMidDate: Date | number = subMonths(new Date(), 7);
  nextMidDate: Date | number = null;
  previousAction: String;
  offset = 0;

  constructor(private api: ApiService,
    private fieldCS: FieldControlService) {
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
    // this.loadSalesPerson();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.expand && changes.expand.currentValue !== undefined) {
      this.data = [];
      this.loadSalesPerson();
    }
  }

  loadData(event) {
    const date = event.date;
    this.currentMidDate = date;
    this.previousAction = event.action;
    if(!this.currentMonth) {
      if (addMonths(date, this.expand ? 14 : 7) > new Date()) {
        this.nextMidDate = null;
      } else {
        this.nextMidDate = addMonths(date, this.expand ? 14 : 7);
      }
      this.previousMidDate = subMonths(date, this.expand ? 14 : 7);
    } else {
      if(this.previousAction === 'right' && this.offset > 0) {
        this.offset -= 1
      } else {
        this.offset += 1
      }
      if (this.offset === 0){
        this.previousMidDate = null;
        this.nextMidDate = 1;
      } else {
        this.previousMidDate = this.offset - 1;
        this.nextMidDate = this.offset + 1;
      }
    }
    this.loadSalesPerson();
  }

  loadSalesPerson() {
    if (this.currentMonth) {
      this.callSalesPersonCurrentMonthAPI();
    } else {
      this.callSalesPersonAPI(this.currentMidDate)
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
        if (this.offset === 0) {
          this.previousMidDate = null;
        }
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
        const t = {
          "dimension_filters": [
            {
              "filters": temp,
              "operator_string": "or"
            }
          ]
        }
        params['report_parameters'] = Object.assign(params['report_parameters'], t);
        return params;
        // return Object.assign(params['report_parameters'], t);
      } else {
        return params;
      }
    } else {
      return params;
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
        ],
        "pagination": {
        	"limit": this.expand ? 15: 7,
        	"offset": this.offset
        }
      }
    };
    params = this.getSalePersonDimensionFilter(params);
    
    
    const url = "core/salesPersonMetrics/metrics/";
    this.api.postBaseURL(url, params).subscribe(result => {
      let temp = [];
      result.forEach(element => {
        const t = {
          month: 'May',
          label: element.salesPerson__user__username.split('.')[0],
          target: element.target__sum,
          booked: element.bookedRevenue__sum,
          delivered: element.deliveredRevenue__sum
        }
        temp.push(t);
      });
      if (temp.length > 0) {
        this.finalDataToGraph(temp);
      }
    });
  }

  callSalesPersonAPI(date) {
    console.log(date);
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
