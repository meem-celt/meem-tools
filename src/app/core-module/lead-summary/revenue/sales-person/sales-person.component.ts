import { Component, OnChanges, SimpleChanges, Input } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { RevenueGraphData } from '../revenue.component';
import { subMonths, format, startOfMonth, endOfMonth, addMonths, eachMonthOfInterval, isSameMonth, isSameYear, isBefore, isAfter, parse } from 'date-fns';
import { FormGroup } from '@angular/forms';
import { BaseInputField } from 'src/app/shared-module/custom-forms/base-input-field';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';

@Component({
  selector: 'app-sales-person',
  templateUrl: './sales-person.component.html',
  styleUrls: ['./sales-person.component.scss']
})
export class SalesPersonComponent implements OnChanges {
  @Input() expand: boolean = false;

  dropDownOpen = false;
  username = 'All';
  dropDownForm: FormGroup = this.fieldCS.toFormGroup([]);
  dropdownField: BaseInputField<any>[];
  fieldControllerName = 'salesPerson';

  data: RevenueGraphData[];
  currentMonth = false;
  currentMidDate: Date | number = new Date();
  previousMidDate: Date | number = subMonths(new Date(), 7);
  nextMidDate: Date | number = addMonths(this.currentMidDate, this.expand ? 14 : 7);;
  previousAction: String;
  offset = 0;

  initial_date = new Date('01-01-2016');

  constructor(private api: ApiService,
    private fieldCS: FieldControlService,
    private preference: PrefrencesService) {
    this.createNewForm();
    // this.loadSalesPerson();
    this.preference.getPreferences().subscribe(val => {
      const index = val.findIndex(el => el['name'] === 'initial_data_date');
      if (index > -1) {
        this.initial_date = parse(val[index]['value'], "dd-MM-yyyy", new Date());
      }
    });
  }

  createNewForm() {
    this.api.getFormGroupConfiguration('salesPersonRevenueGraph').subscribe(result=> {
      if (result.results && result.results.length > 0 && result.results[0]['fields'] && result.results[0]['fields'].length > 0) {
        this.dropdownField = this.fieldCS.toFormFieldObjects(result.results[0]['fields']);
        this.dropDownForm = this.fieldCS.toExistingGroup(this.dropDownForm, this.dropdownField);
      }
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.expand && changes.expand.currentValue !== undefined) {
      this.data = [];
      this.previousAction = null;
      this.loadSalesPerson();
    }
  }

  setCurrentDate() {
    this.currentMidDate = new Date();
  }

  loadData(event) {
    // console.log(event);
    this.currentMidDate = event.date;
    this.previousAction = event.action;
    this.toggleORload();
  }

  toggleORload() {
    // this.offset = 0;
    this.loadPageNation();
    this.loadSalesPerson();
  }

  monthWise() {
    if (Number(this.currentMidDate) >= 0 && Number(this.currentMidDate) <= 100) {
      this.currentMidDate = startOfMonth(new Date());
    }
    this.nextMidDate = addMonths(this.currentMidDate, this.expand ? 14 : 7);
    this.previousMidDate = subMonths(this.currentMidDate, this.expand ? 14 : 7);
  }

  thisMonth() {
    if (Number(this.currentMidDate) >= 0 && Number(this.currentMidDate) <= 100) {
      this.offset = Number(this.currentMidDate);
      if (this.offset === 0) {
        this.previousMidDate = null;
      } else {
        this.previousMidDate = this.offset - 1;
      }
      this.nextMidDate = this.offset + 1;
    } else {
      this.offset = 0;
      this.currentMidDate = this.offset;
      this.previousMidDate = null;
      this.nextMidDate = this.offset + 1;
    }
  }

  getName(name) {
    if (name.length > 30) {
      return name.substring(0, 25).concat('...', name.substring(name.length - 3, name.length));
    }
    return name;
  }

  toggle(event) {
    this.currentMonth = event;
    if (this.currentMonth) {
      this.offset=0;
      this.toggleORload();
    } else {
      this.setCurrentDate();
      this.toggleORload();
    }
  }

  updateName() {
    // this.currentMidDate = this.offset;
    const data = this.dropDownForm.controls[this.fieldControllerName].value;
    if (data.length > 1) {
      this.username = 'Multiple';
    } else {
      this.username = this.getName(data[0].name);
    }
  }

  loadPageNation() {
    if (!this.currentMonth) {
      this.monthWise();
    } else {
      this.thisMonth();
    }
  }

  loadSalesPerson() {
    if (this.currentMonth) {
      this.callSalesPersonCurrentMonthAPI();
    } else {
      this.callSalesPersonAPI(this.currentMidDate)
    }
  }

  reset() {
    this.createNewForm();
    this.setCurrentDate();
    setTimeout(() => {
      this.loadSalesPerson();
      this.updateName();
    }, 500);
  }

  finalDataToGraph(data) {
    if (this.currentMonth) {
      const remaning = (this.expand ? 15 : 7) - data.length;
      if (remaning !== 0) {
        for (let i = 0; i < remaning; i++) {
          const t = {
            month: i,
            label: i.toString() + "empty",
            target: 0,
            booked: 0,
            delivered: 0,
            isEmpty: true
          };
          data.push(t);
        }
        this.nextMidDate = null;
        if (this.offset === 0) {
          this.previousMidDate = null;
        }
      }
    } else {
      let temp = []
      const btwDate = this.getOverallDates(this.currentMidDate);
      const monthsBtw = eachMonthOfInterval({ 'start': new Date(btwDate['start_date']), 'end': new Date(btwDate['end_date']) });
      for (let index in monthsBtw) {
        const val = data.findIndex(el => isSameMonth(new Date(monthsBtw[index]), new Date(el.month)) && isSameYear(new Date(monthsBtw[index]), new Date(el.month)));
        const element = val !== -1 ? data[val] : null;
        const date = new Date(monthsBtw[index]);
        const t = {
          month: date,
          label: format(date, "MMM '''").concat(format(date, 'yy')),
          target: element ? element.target : 0,
          booked: element ? element.booked : 0,
          delivered: element ? element.delivered : 0,
          isEmpty: element == null ? true : false
        }
        temp.push(t);
      }
      data = temp;
    }
    this.data = data.reverse();
  }

  getOverallDates(month) {
    const start_date = subMonths(new Date(month), this.expand ? 12 : 4);
    const end_date = addMonths(new Date(month), this.expand ? 3 : 3);
    return {
      "start_date": format(startOfMonth(start_date), 'yyyy-MM-dd'),
      "end_date": format(endOfMonth(end_date), 'yyyy-MM-dd')
    }
  }

  getNullCheckParams() {
    return {
      "dimension_filters": [
        {
          "filters": [{
            "field": "salesPerson",
            "value": null,
            "operator_string": "=",
            "include": false
          }]
        }],
      "operator_string": "or"
    }
  }

  getSalePersonDimensionFilter(params) {
    if (this.dropDownForm.controls[this.fieldControllerName] && this.dropDownForm.controls[this.fieldControllerName].value) {
      let val = this.dropDownForm.controls[this.fieldControllerName].value;
      if (val.findIndex(x => x.id === 0) === -1) {
        let temp = val.map(el => el.id);
        if (temp.length > 0) {
          const t = {
            "dimension_filters": [
              {
                "filters": [{
                  "field": "salesPerson__in",
                  "value": temp,
                  "operator_string": "=",
                  "include": true
                },
                {
                  "field": "salesPerson",
                  "value": null,
                  "operator_string": "=",
                  "include": false
                }],
                "operator_string": "and"
              }
            ]
          }
          params['report_parameters'] = Object.assign(params['report_parameters'], t);
        }
        return params;
        // return Object.assign(params['report_parameters'], t);
      } else {
        params['report_parameters'] = Object.assign(params['report_parameters'], this.getNullCheckParams());
        return params;
      }
    } else {
      params['report_parameters'] = Object.assign(params['report_parameters'], this.getNullCheckParams());
      return params;
    }
  }

  callSalesPersonCurrentMonthAPI() {
    let params = {
      "report_parameters": {
        "date_range": {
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
          "limit": this.expand ? 15 : 7,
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
          month: '',
          label: element.salesPerson__user__username,
          target: element.target__sum,
          booked: element.bookedRevenue__sum,
          delivered: element.deliveredRevenue__sum
        }
        temp.push(t);
      });
      if (!(temp.length === 0 && this.offset > 0)) {
        this.finalDataToGraph(temp);
      } else {
        if (this.previousAction === 'left') {
          this.previousMidDate = null;
          this.nextMidDate = - this.offset;
        } else {
          this.nextMidDate = null;
          this.previousMidDate = + this.offset;

        }
      }
    });
  }

  getFormatedData(dateRange, data) {
    let temp = [];
    const monthsBtw = eachMonthOfInterval({ 'start': new Date(dateRange['start_date']), 'end': new Date(dateRange['end_date']) });
    for (let index in monthsBtw) {
      const val = data.findIndex(el => isSameMonth(new Date(monthsBtw[index]), new Date(el.monthly)) && isSameYear(new Date(monthsBtw[index]), new Date(el.monthly)));
      const element = val !== -1 ? data[val] : null;
      const date = new Date(monthsBtw[index]);
      const t = {
        month: date,
        label: format(date, "MMM '''").concat(format(date, 'yy')),
        target: element ? element.target__sum : 0,
        booked: element ? element.bookedRevenue__sum : 0,
        delivered: element ? element.deliveredRevenue__sum : 0,
        isEmpty: element == null ? true : false
      }
      temp.push(t);
    }
    return temp.reverse();
  }

  callSalesPersonAPI(date) {
    const dateRange = this.getOverallDates(date);
    let params = {
      "report_parameters": {
        'time_dimension': "monthly",
        "date_range": dateRange,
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
      this.data = this.getFormatedData(dateRange, result);
        if (result.length > 0) {
          if (result[0] && !isSameMonth(new Date(dateRange['end_date']), new Date(result[0]['monthly'])) && isAfter(new Date(dateRange['end_date']), new Date())
              && (this.previousAction === 'right' || this.previousAction == undefined) && isAfter(new Date(this.data[0]['month']), new Date())) {
            this.nextMidDate = null;
          } else {
            this.nextMidDate = addMonths(this.currentMidDate, this.expand ? 14 : 7);
          }
          if (result[result.length - 1] && !isSameMonth(new Date(dateRange['start_date']), new Date(result[result.length - 1]['monthly']))
              && (this.previousAction === 'left' || this.previousAction == undefined) && isBefore(new Date(this.data[this.data.length - 1]['month']), this.initial_date)) {
            this.previousMidDate = null;
          } else {
            this.previousMidDate = subMonths(this.currentMidDate, this.expand ? 14 : 7);
          }
        } else {
          if (this.previousAction == 'left' && isBefore(new Date(this.data[this.data.length - 1]['month']), this.initial_date)) {
            this.previousMidDate = null;
          } else {
            this.previousMidDate = subMonths(this.currentMidDate, this.expand ? 14 : 7);
          }
          if ((this.previousAction == 'right' || this.previousAction == undefined) && isAfter(new Date(this.data[0]['month']), new Date())) {
            this.nextMidDate = null;
          } else {
            this.nextMidDate = addMonths(this.currentMidDate, this.expand ? 14 : 7);
          }
        }
    });
  }
}
