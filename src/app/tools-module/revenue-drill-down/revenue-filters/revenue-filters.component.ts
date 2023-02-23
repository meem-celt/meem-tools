import { Component, OnInit, Output, EventEmitter, SimpleChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { UntypedFormGroup } from '@angular/forms';
import { topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { format, startOfMonth, endOfMonth, subMonths } from 'date-fns/esm';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

@Component({
  selector: 'app-revenue-filters',
  templateUrl: './revenue-filters.component.html',
  styleUrls: ['./revenue-filters.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class RevenueFiltersComponent implements OnInit {
  form_name = 'Revenue Drill-Down';
  filterTitle = 'Direct';
  formFields: any[];
  form: UntypedFormGroup;
  drilldownSub;
  initialLoad = false;
  isReset = false;
  programmaticPartners = [];
  params: any;
  @Output() public displayDataChange = new EventEmitter<any>();
  @Output() public programmaticToggled = new EventEmitter<any>();
  @Output() public selectedPartners = new EventEmitter<any>();

  constructor(
    private service: ApiService,
    private dataShare: DataShareService,
    private fieldCS: FieldControlService,
    private mixpanelService: MixpanelService) {
    this.form = this.fieldCS.toFormGroup([]);
  }

  ngOnInit(): void {
    this.drilldownSub = this.dataShare.getDrilldown().subscribe(result => {
      this.toggleForms(result);
    })
  }

  getPartners() {
    this.service.getProgrammaticPartners().subscribe(result => {
      this.programmaticPartners = result['results'];
    })
  }

  getReport() {
    this.form = this.fieldCS.toFormGroup([]);
    if (!this.initialLoad) {
      this.service.getFormGroupConfiguration(this.form_name).subscribe(result => {
        result.results.forEach((formConfig) => {
          let config = formConfig;
          if(config.meta && config.meta.hasOwnProperty('request_params')){
            this.params = config.meta.request_params;
          }
          this.formFields = this.fieldCS.toFormFieldObjects(config.fields);
          this.form = this.fieldCS.toExistingGroup(this.form, this.formFields);
          this.formFields.forEach(el => {
            if (el.key !== 'monthSelection' && el.key !== 'org') {
              if (el.metaData && el.metaData.defaultValue) {
                this.form.controls[el.key].setValue(el.metaData.defaultValue);
              }
            }
            if (el.key === 'programmaticPartner' && this.form_name === 'programmaticDrillDown') {
              if (el.metaData && el.metaData.defaultValue) {
                this.form.controls['programmaticPartner'].setValue([{ "id": 0, "name": "All" }]);
              }
            }
            if (el.key === 'org' && this.form_name === 'Revenue Drill-Down') {
              this.service.getCurrentUserInfo().subscribe({ next: res => {
                this.form.controls[el.key].setValue(res);
                this.initialLoad = true;
              }, error: err => {
                if (err) {
                  this.service.getJuniorInfo().subscribe({ next: res => {
                    if (res && res.results) {
                      this.setOrgIdFormControl(res, el.key);
                      this.initialLoad = true;
                    }
                  }, error: error => {
                    this.form.controls[el.key].setValue('');
                    this.initialLoad = true;
                  }});
                }
              }});
            } else {
              this.initialLoad = true;
            }
            if (el.metaData.hasOwnProperty('isHideOnValueChanges') && Array.isArray(el.metaData.isHideOnValueChanges)) {
              const showValues = el.metaData.isHideOnValueChanges;
              this.form.controls[el.metaData.dynamicKey].valueChanges.subscribe(values => {
                if (values.hasOwnProperty('name')) {
                  values = values.name;
                  if (!showValues.includes(values)) {
                    this.form.controls[el.key].disable();
                    el.metaData.isHidden = true; 
                  } else {
                    el.metaData.isHidden = false; 
                    this.form.controls[el.key].enable();
                  }
                }
              });
            }
          });
          let value = format(startOfMonth(new Date()), 'yyyy-MM-dd') + ',' + format(new Date(), 'yyyy-MM-dd');
          this.form.controls['monthSelection'].setValue(value);
        });
        // submit data on first load by default
        if (this.formFields) {
          this.onSubmit();
        }
      });
    }
  }

  toggleForms(drilldown) {
    this.initialLoad = false;
    switch (drilldown.value) {
      case 'direct':
      default:
        this.filterTitle = drilldown.label;
        this.form_name = 'Revenue Drill-Down';
        this.programmaticToggled.emit(false);
        break;
      case 'programmatic':
        this.filterTitle = drilldown.label;
        this.form_name = 'programmaticDrillDown';
        this.programmaticToggled.emit(true);
        break;
    }
    this.getPartners();
    this.getReport();
  }

  resetFieldsToDefault() {
    this.isReset = true;
    if (this.form_name === 'Revenue Drill-Down') {
      this.formFields.forEach(el => {
        if (el.key !== 'monthSelection' && el.key !== 'org') {
          if (el.metaData && el.metaData.resetToDefaultValue) {
            if (JSON.stringify(this.form.controls[el.key].value) !== JSON.stringify(el.metaData.resetToDefaultValue)) {
              this.form.controls[el.key].setValue(el.metaData.resetToDefaultValue);
            }
          } else {
            this.form.controls[el.key].reset();
          }
        }
      });
      let value = format(startOfMonth(new Date()), 'yyyy-MM-dd') + ',' + format(endOfMonth(new Date()), 'yyyy-MM-dd');
      this.form.controls['monthSelection'].setValue(value);
      this.service.getCurrentUserInfo().subscribe(res => {
        if (this.form.controls['org'].value.id !== res.id) {
          this.form.controls['org'].setValue(res);
        }
        this.form.markAsUntouched();
        this.onSubmit();
        this.isReset = false;
      });
    } else {
      this.formFields.forEach(el => {
        if (el.key !== 'monthSelection' && el.key !== 'programmaticPartner') {
          this.form.controls[el.key].reset();
        }
      })
      let value = format(startOfMonth(new Date()), 'yyyy-MM-dd') + ',' + format(new Date(), 'yyyy-MM-dd');
      this.form.controls['monthSelection'].setValue(value);
      if (this.form.controls['programmaticPartner'].value.length > 0 && this.form.controls['programmaticPartner'].value[0]['name'] !== 'All' || this.form.controls['programmaticPartner'].value.length === 0) {
        this.form.controls['programmaticPartner'].setValue([{ "id": 0, "name": "All" }]);
      }
      this.form.markAsUntouched();
      this.onSubmit();
      this.isReset = false;
    }
  }

  onSubmit() {
    let submissionData = {};
    let mixpanelData = {};
    let ORGWISEDATA = 'orgwise_data';
    if (this.formFields && this.form_name === 'Revenue Drill-Down') {
      this.formFields.forEach(field => {
        if (field.key === 'drilldownDimension') {
          if (this.form.controls[field.key].value) {
            submissionData['dimension_id'] = this.form.controls[field.key].value.id;
            mixpanelData['Dimension'] = this.form.controls[field.key].value.name;
          }
        }
        if (field.key === 'drilldownDimension') {
          if (this.form.controls[field.key].value) {
            submissionData['dimension_id'] = this.form.controls[field.key].value.id;
            mixpanelData['Dimension'] = this.form.controls[field.key].value.name;
          }
        }
        if (field.key === 'salesRegion') {
          if (this.form.controls[field.key].value) {
            let data = [];
            this.form.controls[field.key].value.map(el => { data.push((el.id).toString()); });
            submissionData['regionIds'] = data;
            mixpanelData['Region'] = this.form.controls[field.key].value.name;
          }
        }
        if (field.key === ORGWISEDATA && !field.metaData.isHidden) {
          if (this.form.controls[field.key].value === false || this.form.controls[field.key].value) {
            submissionData[ORGWISEDATA] = this.form.controls[field.key].value;
            mixpanelData[ORGWISEDATA] = this.form.controls[field.key].value;
          }
        }
        if (field.key === 'org') {
          if (this.form.controls[field.key].value) {
            submissionData['orgId'] = this.form.controls[field.key].value.id;
            mixpanelData['Org'] = this.form.controls[field.key].value.name;
          }
        }
        if (this.params && this.params.hasOwnProperty(field.key) && field['metaData']) {
          let data = this.fieldCS.getRequestParams(this.params, this.form.controls, field.key, submissionData);
          submissionData = data;
        }
        if (field.key === 'monthSelection') {
          if (this.form.controls[field.key].value) {
            submissionData['startDate'] = this.form.controls[field.key].value.split(',')[0];
            submissionData['endDate'] = this.form.controls[field.key].value.split(',')[1];
          } else {
            submissionData['startDate'] = format(startOfMonth(new Date()), 'yyyy-MM-dd');
            submissionData['endDate'] = format(endOfMonth(new Date()), 'yyyy-MM-dd')
          }
          
          mixpanelData['MonthFrom'] = format(new Date(submissionData['startDate']), "MMM '\''") + format(new Date(submissionData['startDate']), "yy");
          mixpanelData['MonthTo'] = format(new Date(submissionData['endDate']), "MMM '\''") + format(new Date(submissionData['endDate']), "yy");
        }
      });
    } else {
      this.formFields.forEach(field => {
        if (field.key === 'programmaticPartner') {
          let names = this.form.controls[field.key].value.map(item => item.name);
          if (names && !names.includes('All')) {
            submissionData['partner__name'] = names;
            mixpanelData['IndirectPartner'] = names;
            this.selectedPartners.emit(this.form.controls[field.key].value);
          } else {
            mixpanelData['IndirectPartner'] = 'All';
            this.selectedPartners.emit(this.programmaticPartners);
          }
        }
        if (field.key === 'inventory_type') {
          if (this.form.controls[field.key].value !== 'All') {
            submissionData['inventory_type'] = this.form.controls[field.key].value;
            mixpanelData['IndirectPartner'] = this.form.controls[field.key].value;
          } else {
            delete submissionData['inventory_type'];
          }
        }
        if (field.key === 'monthSelection') {
          if (this.form.controls[field.key].value) {
            submissionData['date__range'] = this.form.controls[field.key].value.split(',')[0] + ',' + this.form.controls[field.key].value.split(',')[1];
          } else {
            submissionData['date__range'] = format(subMonths(startOfMonth(new Date()), 1), 'yyyy-MM-dd') + ',' + format(subMonths(endOfMonth(new Date()), 1), 'yyyy-MM-dd');
          }
          
          mixpanelData['DateFrom'] = new Date(submissionData['date__range'].split(',')[0]).toISOString();
          mixpanelData['DateTo'] = new Date(submissionData['date__range'].split(',')[1]).toISOString();
        }
      })
    }
    this.mixpanelService.reportRefreshed(this.filterTitle, mixpanelData, this.isReset);
    this.displayDataChange.emit(submissionData);
  }

  setOrgIdFormControl(res, key) {
    if (res.results.length > 0 && res.results[0] && res.results[0].hasOwnProperty('id')) {
      this.form.controls[key].setValue(res.results[0]);
    } else {
      this.form.controls[key].setValue('');
    }
  }

  submitDataOnReset() {
    this.onSubmit();
    this.isReset = false;
  }

  ngOnDestroy() {
    this.drilldownSub.unsubscribe();
  }
}