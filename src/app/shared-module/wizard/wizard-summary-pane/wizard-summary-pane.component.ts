import { Component, Input, Output, EventEmitter, ChangeDetectorRef } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { parse } from 'date-fns';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { WizardService } from '../_service/wizard.service';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';

@Component({
  selector: 'app-wizard-summary-pane',
  templateUrl: './wizard-summary-pane.component.html',
  styleUrls: ['./wizard-summary-pane.component.scss']
})

export class WizardSummaryPaneComponent {
  @Input() last: boolean;
  @Input() id: number;
  @Input() wizardTitle: string;
  @Input() createAnother: boolean;
  @Output() public lineItemCreated = new EventEmitter<{}>();

  form: FormGroup;
  detailForm: any;
  detailFormFields: any;

  addButtonToggle: any;
  loadTargeting: boolean;
  disabled: boolean = true;
  lineItemdata: any;
  lineItemDate: string = '-';
  rateCardName: string = '-';
  discount: number = 0;
  lineItemCount: number;
  currencyFormat: string;
  typeName: string;

  constructor(
    private dataShare: DataShareService,
    private snackbarService: SnackbarService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private wizardService: WizardService,
    private fieldCS: FieldControlService,
    private service: ApiService,
    private preference: PrefrencesService
  ) {
    this.form = this.fieldCS.toFormGroup([]);
    this.dataShare.getToggleAddState().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.addButtonToggle = result['isOpened'];
      }
    });
    this.dataShare.getWizardRightClick().subscribe(result => {
      if (result['currentIndex'] !== result['nextIndex']) {
        this.updateSummaryPane();
      }
    })
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
    });
    this.wizardService.setSubmitted(false);
    this.dataShare.getCurrentForm().subscribe(result => this.detailForm = result);
  }

  ngOnChanges(changes) {
    if (changes && changes.id && changes.id.currentValue) {
      this.service.getLineItem(changes.id.currentValue, '').subscribe(result => {
        this.lineItemdata = result;
        this.discount = ((this.lineItemdata.originalRate - Number(this.lineItemdata.rate)) / (this.lineItemdata.originalRate)) * 100;
        this.setRateCardName();
        this.setTypeName();
        this.setTimeString();
      })
      this.loadTargetingComponent();
      this.cdr.detectChanges();
    } else if (changes && changes.id && changes.id.currentValue === null) {
      this.lineItemdata = {};
      this.discount = 0;
    }
    if (changes && changes.last && changes.last.currentValue === true) {
      this.disabled = false;
    }
  }

  setTimeString() {
    if (this.lineItemdata['startDate'] && this.lineItemdata['endDate']) {
      let startDate = parse(this.lineItemdata['startDate'], 'yyyy-MM-dd', new Date());
      let startTime = parse(this.lineItemdata['startTime'] ? this.lineItemdata['startTime'] : '00:00:00', 'HH:mm:ss', new Date())
      startDate.setHours(startTime.getHours());
      startDate.setMinutes(startTime.getMinutes());

      let endDate = parse(this.lineItemdata['endDate'], 'yyyy-MM-dd', new Date());
      let endTime = parse(this.lineItemdata['endTime'] ? this.lineItemdata['endTime'] : '00:00:00', 'HH:mm:ss', new Date())
      endDate.setHours(endTime.getHours());
      endDate.setMinutes(endTime.getMinutes());

      this.lineItemDate = new Date(startDate.getTime()).toISOString() + "," + new Date(endDate.getTime()).toISOString()
    } else {
      this.lineItemDate = this.lineItemdata['lineItemDateRange'];
    }
  }

  setTypeName() {
    this.service.getLineItemOptions().subscribe(result => {
      if (this.lineItemdata['lineItemOption']) {
        this.typeName = result.results.find(item => item.id === this.lineItemdata['lineItemOption'])['name'];
      }
    })
  }

  setRateCardName() {
    if (this.lineItemdata && this.lineItemdata.rateDetails) {
      this.rateCardName = this.lineItemdata.rateDetails.split('/')[1];
    }
    if (this.lineItemdata && this.lineItemdata['rateCardJourney']) {
      this.rateCardName = this.lineItemdata['rateCardJourney'][0]['name'];
    }
  }

  updateSummaryPane() {
    setTimeout(() => {
      let { rate, quantity, value } = this.lineItemdata;
      this.lineItemdata = JSON.parse(localStorage.getItem('lineItem'));
      this.loadTargetingComponent();
      if (this.lineItemdata['originalRate']) {
        this.setRateCardName();
        this.discount = ((this.lineItemdata.originalRate - Number(this.lineItemdata.rate)) / (this.lineItemdata.originalRate)) * 100;
      } else {
        this.lineItemdata['rate'] = rate;
        this.lineItemdata['quantity'] = quantity;
        this.lineItemdata['value'] = value;
        this.setTypeName();
      }
      this.setTimeString();
    }, 500);
  }

  saveWizardItem(createAnother) {
    let valid = this.checkForValidation();
    if (valid) {
      this.disabled = true;
      let formatted_data = this.wizardService.toFormSubmitValue(this.lineItemdata, this.id);
      this.wizardService.setSubmitted(true);
      let title;
      if (this.wizardTitle.includes('Create')) {
        title = this.wizardTitle.replace('Create ', '').toLowerCase();
      } else if (this.wizardTitle.includes('Edit')) {
        title = this.wizardTitle.replace('Edit ', '').toLowerCase();
      }
      title = title.charAt(0).toUpperCase() + title.slice(1);
      if (!this.id) {
        this.service.createLineItem(formatted_data).subscribe(result => {
          if (result) {
            this.snackbarService.add({
              msg: `${title} created successfully`,
              action: [
                {
                  text: "Close",
                  onClick: () => {
                    this.snackbarService.clear();
                  }
                }],
              timeout: 2000
            });
            setTimeout(() => {
              let obj = { lineItem: result, id: result.targeting_id, customDisplayData: true, createAnother };
              this.lineItemCreated.emit(obj);
            }, 2500);
          }
        }, error => {
          console.log(error);
          this.disabled = false;
          this.snackbarService.add({
            msg: `${title} could not be created`,
            action: [
              {
                text: "Close",
                onClick: () => {
                  this.snackbarService.clear();
                }
              }],
            timeout: 3000
          });
          this.router.navigate(['core']);
        });
      } else {
        this.service.updateLineItem(formatted_data, this.id).subscribe(result => {
          if (result) {
            this.snackbarService.add({
              msg: `${title} updated successfully`,
              action: [
                {
                  text: "Close",
                  onClick: () => {
                    this.snackbarService.clear();
                  }
                }],
              timeout: 2000
            });
            setTimeout(() => {
              let obj = { lineItem: result, id: result.targeting_id, customDisplayData: true, createAnother }
              this.lineItemCreated.emit(obj);
            }, 2500);
          }
        }, error => {
          console.log(error);
          this.disabled = false;
          this.snackbarService.add({
            msg: `${title} could not be updated`,
            action: [
              {
                text: "Close",
                onClick: () => {
                  this.snackbarService.clear();
                }
              }],
            timeout: 2000
          });
          this.router.navigate(['core']);
        });
      }
      this.dataShare.setRateCardJourney({});
      // this.disabled = false;
    }
  }


  loadTargetingComponent() {
    this.loadTargeting = true;
  }

  checkForValidation() {
    let isValid = true;
    const fieldsWithError = [];
    this.detailFormFields = JSON.parse(localStorage.getItem('currentFormFields'));
    this.detailFormFields.some(res => {
      if (res.required) {
        if (Array.isArray(this.detailForm.getRawValue()[res.key])) {
          if (this.detailForm.getRawValue()[res.key].length <= 0) {
            isValid = false;
            this.detailForm.controls[res.key].setErrors({ "customError": "This is a mandatory field" });
            fieldsWithError.push(res);
          }
        } else {
          if (this.detailForm.getRawValue()[res.key]) {
            if (this.detailForm.controls[res.key].errors && Object.keys(this.detailForm.controls[res.key].errors).length > 0) {
              isValid = false;
              this.detailForm.controls[res.key].setErrors({ "customError": "This is a mandatory field" });
              fieldsWithError.push(res);
            }
          } else {
            isValid = false;
            this.detailForm.controls[res.key].setErrors({ "customError": "This is a mandatory field" });
            fieldsWithError.push(res);
          }
        }
      } else {
        if (this.detailForm.controls[res.key].errors && Object.keys(this.detailForm.controls[res.key].errors).length > 0) {
          isValid = false;
          this.detailForm.controls[res.key].setErrors({ "customError": "This is a mandatory field" });
          fieldsWithError.push(res);
        }
      }
    });
    this.scroll(fieldsWithError);
    return isValid;
  }
  // Scroll to the First Field with Error
  scroll(fieldsWithError) {
    const firstFieldWithError = [...fieldsWithError].shift();
    const el = document.getElementById(firstFieldWithError.key + 'label');
    if (el) {
      el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }
}