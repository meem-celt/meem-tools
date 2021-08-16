import { Component, OnInit, Input, SimpleChanges, ChangeDetectorRef, EventEmitter, Output, OnDestroy } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { FormGroup, FormArray, FormBuilder } from '@angular/forms';
import { FieldControlService } from '../_service/field-control.service';
import * as uuid from 'uuid';
import { Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';
import { topHalfLoadingAnimation } from '../../_shared-utility/dataLoadingAnimations';

@Component({
  selector: 'app-revenue-recon-goal-level',
  templateUrl: './revenue-recon-goal-level.component.html',
  styleUrls: ['./revenue-recon-goal-level.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class RevenueReconGoalLevelComponent implements OnInit, OnDestroy {
  @Output() public displayDataChange = new EventEmitter<any>();
  isGoalStateOpen = true;
  isReconOptionsStateOpen = true;
  metaData = [];
  @Input() pageId;
  @Input() goalReconData;
  form_name = 'Goal Details Recon Revenue';
  recon_form_name = 'Recon Options';
  formFields: any[];
  form: FormGroup;
  reconForm: FormGroup;
  reconFormFields: any[];
  formJoin: FormGroup;
  isInvalid = true;
  array: FormArray;
  formArr = [];
  checkbox;
  overrideRevenueIdsArr = [];
  monthRange;
  locked = false;
  lockValue = 'Unlocked';
  subCampaignLength;
  subCampaignData;
  billableMetric;
  editMode: boolean;
  leadId;
  leadPageName;
  reconOptionsFormLoad = false;

  constructor(private service: ApiService, private fieldCS: FieldControlService, private fb: FormBuilder,
    private router: Router, private dataShare: DataShareService, private cdr: ChangeDetectorRef, private snackbarService: SnackbarService) {
    this.dataShare.getRevenueReconcilationEditPane().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        if (result['isOpened']) {
          this.editMode = true;
          this.leadId = result['leadId'];
          this.leadPageName = result['leadPageName'];
        }
      }
    });
    this.form = this.fieldCS.toFormGroup([]);
    this.reconForm = this.fieldCS.toFormGroup([]);
  }

  ngOnInit(): void {

  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.pageId && changes.pageId.currentValue) {
      this.getMetaData(this.pageId);
    }
    if (changes.goalReconData && changes.goalReconData.currentValue) {
      this.locked = changes.goalReconData.currentValue.isRORevenueValueLocked;
      this.subCampaignLength = changes.goalReconData.currentValue.subCampaign.length;
      this.subCampaignData = changes.goalReconData.currentValue.subCampaign;
      this.cdr.detectChanges();
      this.getReconForm();
      this.getReconOptionsForm();
      this.formJoin = new FormGroup({ form1: this.form, form2: this.reconForm });
      this.goalReconData = changes.goalReconData.currentValue;
      this.setLeadIDtoSessionStorageForReconCurrency();
    }
  }

  ngAfterViewInit() {
    this.cdr.detectChanges();
  }
  
  setLeadIDtoSessionStorageForReconCurrency() {
    if (this.goalReconData && this.goalReconData.hasOwnProperty('id') && this.goalReconData['id']) {
      this.service.getGoal(this.goalReconData['id'], {'fields': 'lineItem__lead', 'depth': 1}).subscribe(result => {
        if (result && result.hasOwnProperty('lineItem') && result['lineItem']['lead']) {
          sessionStorage.setItem("recon", JSON.stringify({"lead": result['lineItem']['lead'] }));
        }
      });
    }
  }

  getReconForm() {
    this.service.getFormGroupConfiguration(this.form_name).subscribe(result => {
      result.results.forEach((formConfig, index) => {
        const config = formConfig;
        this.formFields = this.fieldCS.toFormFieldObjects(config.fields);
        this.form = this.fieldCS.toExistingGroup(this.form, this.formFields);
        if (this.goalReconData.roRevenueValue !== null) {
          if (this.form && this.form.controls && this.form.controls['roValue']) {
            this.form.controls['roValue'].setValue(this.goalReconData.roRevenueValue);
          }
        }
        if (this.goalReconData.billableMetric !== null) {
          if (this.form && this.form.controls && this.form.controls['metric']) {
            this.form.controls['metric'].setValue(this.goalReconData.billableMetric);
          }
          this.billableMetric = this.goalReconData.billableMetric;
        }
      });
    });
  }

  getReconOptionsForm() {
    this.service.getFormGroupConfiguration(this.recon_form_name).subscribe(result => {
      result.results.forEach((formConfig, index) => {
        const config = formConfig;
        this.reconFormFields = this.fieldCS.toFormFieldObjects(config.fields);
        this.reconForm = this.fieldCS.toExistingGroup(this.reconForm, this.reconFormFields);
        for (let i = 0; i < this.subCampaignData.length; i++) {
          let id = (this.subCampaignData[i].id).toString();
          let bookedRevenueOverrideId = uuid.v4();
          let deliveredRevenueOverrideId = uuid.v4();
          this.reconForm.addControl(id, this.fb.array([]));
          this.formArr.push({ 'id': id, 'data': this.reconForm.get(id)['controls'] });
          this.array = this.reconForm.get(id) as FormArray;
          this.array.removeAt(0);
          this.overrideRevenueIdsArr.push({
            'bookedRevenueOverrideId': bookedRevenueOverrideId, 'deliveredRevenueOverrideId': deliveredRevenueOverrideId,
            'overrideBookedRevenue': false, 'overrideDeliveredRevenue': false
          });
          this.reconFormFields[0].disabled = true;
          this.array.push(this.fieldCS.toFormGroup(this.reconFormFields));
          if (this.reconForm && this.subCampaignData[i]) {
            this.formArr[i].data[0].controls["reconDateRange"].setValue(`${this.subCampaignData[i].startDate}, ${this.subCampaignData[i].endDate}`);
            this.formArr[i].data[0].controls["reconDateRange"].disable();
            this.formArr[i].data[0].controls["reconciledBookedRevenue"].setValue(this.subCampaignData[i].overriddenBookedRevenue);
            this.formArr[i].data[0].controls["reconciledDeliveredRevenue"].setValue(this.subCampaignData[i].overriddenDeliveredRevenue);
            this.formArr[i].data[0].controls["actualBookedRevenue"].setValue(this.subCampaignData[i].actual_booked_revenue);
            this.formArr[i].data[0].controls["actualDeliveredRevenue"].setValue(this.subCampaignData[i].actual_delivered_revenue);
            if (this.subCampaignData[i].exchangeRate !== 1) {
              this.formArr[i].data[0].controls["exchangeRate"].setValue(this.subCampaignData[i].exchangeRate);
            } else {
              this.formArr[i].data[0].controls["exchangeRate"].disable();
            }
            this.overrideRevenueIdsArr[i].overrideBookedRevenue = this.subCampaignData[i].overrideBookedRevenue;
            this.overrideRevenueIdsArr[i].overrideDeliveredRevenue = this.subCampaignData[i].overrideDeliveredRevenue;
            this.overrideRevenueIdsArr[i]['month'] = `Month ${i + 1} - `;
            this.overrideRevenueIdsArr[i]['monthName'] = this.subCampaignData[i].startDate;
          }
        }
        setTimeout(res => {
          this.reconOptionsFormLoad = true;
        },200);
      });
      this.cdr.detectChanges();
    });
  }

  toggleChevron($event) {
    this.isGoalStateOpen = $event;
  }

  toggleChevronForRecon($event) {
    this.isReconOptionsStateOpen = $event;
  }

  getMetaData(id) {
    this.service.getgoalMetadata(id).subscribe(result => {
      result.forEach(element => {
        if (element.name === 'Quantity Type' || element.name === 'Cost Type' ||
          element.name === 'Metric' || element.name === 'Goal Type' || element.name === 'Rate') {
          this.metaData.push(element);
        }
        if (element.name === 'START-END') {
          this.metaData.push(element);
          this.monthRange = element.value;
          if (this.monthRange) {
            let startDate = new Date(this.monthRange.split('-')[0]);
            let endDate = new Date(this.monthRange.split('-')[1]);
            let differenceBtwMonths = (startDate.getTime() - endDate.getTime()) / 1000;
            differenceBtwMonths /= (60 * 60 * 24 * 7 * 4);
          }
        }
      });
    },
      error => {
        this.metaData = [];
        // this.count = 0;
      });
  }

  onSubmit() {
    let submissionData = {};
    submissionData['roRevenueValue'] = this.form.controls['roValue'].value;
    submissionData['billableMetric'] = this.form.controls['metric'].value ? this.form.controls['metric'].value.id : null;
    submissionData['isRORevenueValueLocked'] = this.locked;
    submissionData['subCampaign'] = [];
    this.formArr.forEach((form, index) => {
      let campaign = {};
      campaign['id'] = form.id;
      const formData = form.data[0];

      campaign['startDate'] = formData.controls['reconDateRange'].value.split(',')[0];
      campaign['endDate'] = formData.controls['reconDateRange'].value.split(',')[1];
      // remove space from forst char. fix it later
      campaign['endDate'] = campaign['endDate'].slice(0, 0) + campaign['endDate'].slice(1);
      campaign['overriddenBookedRevenue'] = formData.controls['reconciledBookedRevenue'].value;
      campaign['overrideBookedRevenue'] = this.overrideRevenueIdsArr[index].overrideBookedRevenue;

      campaign['overriddenDeliveredRevenue'] = formData.controls['reconciledDeliveredRevenue'].value;
      campaign['overrideDeliveredRevenue'] = this.overrideRevenueIdsArr[index].overrideDeliveredRevenue;
      campaign['exchangeRate'] = formData.controls['exchangeRate'].value;
      submissionData['subCampaign'].push(campaign);
    });
    this.service.setReconReport(this.pageId, submissionData).subscribe(res => {
      if (res) {
        this.displayDataChange.emit(true);
        this.reconOptionsFormLoad = false;
        this.formArr = [];
        this.overrideRevenueIdsArr = [];
        this.dataShare.setSnackbarShow({
          iconClass: 'icon-approved',
          msg: 'Recon Data Updated Successfully',
          action: [{
              text: "Close"
          }],
          color: '#2F325A;',
          timeout: 2500
        });
      }
    });
  }

  overrideRevenue(event, j, key) {
    this.overrideRevenueIdsArr[j][key] = event.target.checked;
    this.reconForm.controls[key].setValue(event.target.checked);
  }

  getLockColor() {
    if (this.locked) {
      this.lockValue = 'Locked';
      this.form.controls['roValue'].disable();
      return '#F40932';
    } else {
      this.lockValue = 'Unlocked';
      this.form.controls['roValue'].enable();
      return '#19D27E';
    }
  }

  onCancel() {
    if (this.editMode) {
      this.dataShare.toggleRevenueReconcilationEditPane({ 'isOpened': false, 'activeURL': this.router.url, id: null });
      this.dataShare.toggleRevenueReconcilationPane({
        'isOpened': true, 'activeURL': this.router.url, 'tab': '1', 'id': this.leadId, 'page': 'leadDetail', 'name': this.leadPageName
      });
    } else {
      this.dataShare.toggleRevenueReconcilationPane({ 'isOpened': false, 'activeURL': this.router.url, 'id': null });
    }
  }

  ngOnDestroy() {
    sessionStorage.removeItem("recon");
  }  
}