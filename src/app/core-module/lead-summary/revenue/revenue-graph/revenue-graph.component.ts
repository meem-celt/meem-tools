import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { addMonths, subMonths, parse, startOfMonth, eachMonthOfInterval, isSameMonth, endOfMonth, format, isSameYear, isBefore, isAfter } from 'date-fns';
import { BaseInputField } from 'src/app/shared-module/custom-forms/base-input-field';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { SalesMonthlyService } from 'src/app/_services/salesMonthly.service';
import { RevenueGraphUtlity } from '../revenue-graph-utility';
import { RevenueGraphData } from '../revenue.component';

@Component({
  selector: 'app-revenue-graph',
  templateUrl: './revenue-graph.component.html',
  styleUrls: ['./revenue-graph.component.scss']
})
export class RevenueGraphComponent implements OnChanges {
  @Input() expand: boolean = false;
  @Input() fieldControllerName;
  @Input() formName: string;
  @Input() dimensions: string;

  dropDownOpen = false;
  loader = false;
  username = 'All';
  dropDownForm: FormGroup;
  dropdownField: BaseInputField<any>[];
  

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
    private preference: PrefrencesService,
    private revenueAPI: SalesMonthlyService) {
    // this.loadSalesPerson();
    this.preference.getPreferences().subscribe(val => {
      const index = val.findIndex(el => el['name'] === 'initial_data_date');
      if (index > -1) {
        this.initial_date = parse(val[index]['value'], "dd-MM-yyyy", new Date());
      }
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.fieldControllerName && changes.fieldControllerName.currentValue !== undefined) {
      this.dropDownForm = this.fieldCS.toFormGroup([]);
      this.createNewForm();
      this.loadSalesPerson();
    }
    if (changes.expand && changes.expand.currentValue !== undefined) {
      this.data = [];
      this.previousAction = null;
      this.toggleORload();
    }
  }

  createNewForm() {
    this.api.getFormGroupConfiguration(this.formName).subscribe(result=> {
      if (result.results && result.results.length > 0 && result.results[0]['fields'] && result.results[0]['fields'].length > 0) {
        this.dropdownField = this.fieldCS.toFormFieldObjects(result.results[0]['fields']);
        this.dropDownForm = this.fieldCS.toExistingGroup(this.dropDownForm, this.dropdownField);
      }
    });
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

  applyButton() {
    this.updateName();
    this.toggleORload();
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
    if (data.length === 1) {
      this.username = this.getName(data[0].name);
    } else {
      this.username = 'Multiple';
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
    }, 300);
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
            "field": this.fieldControllerName,
            "value": null,
            "operator_string": "=",
            "include": false
          }]
        }],
      "operator_string": "or"
    }
  }

  get isValidForm() {
    return this.dropDownForm && this.dropDownForm.controls[this.fieldControllerName] 
              && this.dropDownForm.controls[this.fieldControllerName].value
              && this.dropDownForm.controls[this.fieldControllerName].value.length > 0;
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
                  "field": this.fieldControllerName + "__in",
                  "value": temp,
                  "operator_string": "=",
                  "include": true
                },
                {
                  "field": this.fieldControllerName,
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
    this.loader = true;
    let params = {
      "report_parameters": {
        "date_range": {
          'start_date': format(startOfMonth(new Date()), 'yyyy-MM-dd'),
          'end_date': format(endOfMonth(new Date()), 'yyyy-MM-dd')
        },
        "metrics": [
          "booked_revenue",
          "delivered_revenue",
          "target"
        ],
        "dimensions": [
          this.dimensions
        ],
        "pagination": {
          "limit": this.expand ? 15 : 7,
          "offset": this.offset
        }
      }
    };
    params = this.getSalePersonDimensionFilter(params);

    params['report_parameters']['metrics'] = ["target"];
    this.revenueAPI.postSalesPersonMetrics(params).subscribe(salesPersonData => {
      params['report_parameters']['metrics'] = ["booked_revenue", "delivered_revenue"];
        this.revenueAPI.postSalesMonthlyMetrics(params).subscribe(salesMonthlyData => {
            console.log(salesPersonData, salesMonthlyData)
            const result = this.revenueAPI.mergeArray(salesPersonData, salesMonthlyData, this.dimensions);
            console.log(result)
            this.loader = false;
            let temp = [];
            result.forEach(element => {
              const t = {
                month: '',
                label: element[this.dimensions],
                target: element.target__sum,
                booked: element.booked_revenue__sum,
                delivered: element.delivered_revenue__sum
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
        booked: element ? element.booked_revenue__sum : 0,
        delivered: element ? element.delivered_revenue__sum : 0,
        isEmpty: element == null ? true : false
      }
      temp.push(t);
    }
    return temp.reverse();
  }

  callSalesPersonAPI(date) {
    this.loader = true;
    const dateRange = this.getOverallDates(date);
    let params = {
      "report_parameters": {
        'time_dimension': "monthly",
        "date_range": dateRange,
        "metrics": [
          "booked_revenue",
          "delivered_revenue",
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
    params['report_parameters']['metrics'] = ["target"];
    this.revenueAPI.postSalesPersonMetrics(params).subscribe(salesPersonData => {
      params['report_parameters']['metrics'] = ["booked_revenue", "delivered_revenue"];
        this.revenueAPI.postSalesMonthlyMetrics(params).subscribe(salesMonthlyData => {
            const result = this.revenueAPI.mergeArray(salesPersonData, salesMonthlyData, "monthly");
            this.loader = false;
            this.data = this.getFormatedData(dateRange, result);
            const response = RevenueGraphUtlity.paginations(result, this.data, dateRange, this.previousAction, this.currentMidDate, this.expand, this.initial_date);
            this.previousMidDate = response.previousMidDate;
            this.nextMidDate = response.nextMidDate;
        });
    });
  }
}
