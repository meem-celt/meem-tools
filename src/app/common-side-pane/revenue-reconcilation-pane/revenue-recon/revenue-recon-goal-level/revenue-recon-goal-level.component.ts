import { Component, OnInit, Input, SimpleChanges, ChangeDetectorRef, EventEmitter, Output, OnDestroy } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { UntypedFormGroup, UntypedFormArray, UntypedFormBuilder } from '@angular/forms';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import * as uuid from 'uuid';
import { UtilsService } from 'src/app/_services/utils.service';
import { topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-revenue-recon-goal-level',
  templateUrl: './revenue-recon-goal-level.component.html',
  styleUrls: ['./revenue-recon-goal-level.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class RevenueReconGoalLevelComponent implements OnInit, OnDestroy {
  @Output() public displayDataChange = new EventEmitter<any>();
  @Output() public cancelTrigger = new EventEmitter<any>();
  isGoalStateOpen = true;
  isReconOptionsStateOpen = true;
  metaData: any;
  @Input() pageId;
  @Input() goalReconData;
  form_name = 'Goal Details Recon Revenue';
  recon_form_name = 'Recon Options';
  formFields: any[];
  form: UntypedFormGroup;
  reconForm: UntypedFormGroup;
  reconFormFields: any[];
  formJoin: UntypedFormGroup;
  isInvalid = true;
  array: UntypedFormArray;
  formArr = [];
  checkbox;
  overrideRevenueIdsArr = [];
  monthRange;
  locked = false;
  lockValue = 'Unlocked';
  subCampaignLength;
  subCampaignData;
  billableMetric;
  reconOptionsFormLoad = false;
  permission: string;
  metaDataConfig = {
    templateColumns: 3
  }
  reconcileStatusObj = {};

  constructor(private service: ApiService, private fieldCS: FieldControlService, private fb: UntypedFormBuilder,
    private cdr: ChangeDetectorRef, private utilService: UtilsService,private dataShare: DataShareService) {
    this.form = this.fieldCS.toFormGroup([]);
    this.reconForm = this.fieldCS.toFormGroup([]);
  }

  ngOnInit(): void {
    this.dataShare.getPermission().subscribe(permission=>{
      permission ? this.permission = permission : '';
    })
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.goalReconData && changes.goalReconData.currentValue) {
      this.locked = changes.goalReconData.currentValue.isRORevenueValueLocked;
      this.subCampaignLength = changes.goalReconData.currentValue.subCampaign.length;
      this.subCampaignData = changes.goalReconData.currentValue.subCampaign;
      this.subCampaignData = this.subCampaignData.reverse();
      this.cdr.detectChanges();
      this.getReconForm();
      this.getReconOptionsForm();
      this.formJoin = new UntypedFormGroup({ form1: this.form, form2: this.reconForm });
      this.goalReconData = changes.goalReconData.currentValue;
      this.setLeadIDtoSessionStorageForReconCurrency();
      this.service.geReconciliationStatus().subscribe({
        next: (result) => {
          if (result?.results) {
            result.results.forEach(el => {
              this.reconcileStatusObj[el.name] = el.id;
            })
          }
        }
      });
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
        this.reconFormFields = this.reconFormFields.sort((a, b) => a.orderingNumber - b.orderingNumber);
        this.reconForm = this.fieldCS.toExistingGroup(this.reconForm, this.reconFormFields);
        for (let i = 0; i < this.subCampaignData.length; i++) {
          let id = (this.subCampaignData[i].id).toString();
          let bookedRevenueOverrideId = uuid.v4();
          let deliveredRevenueOverrideId = uuid.v4();
          this.reconForm.addControl(id, this.fb.array([]));
          this.formArr.push({ 'id': id, 'data': this.reconForm.get(id)['controls'] });
          this.array = this.reconForm.get(id) as UntypedFormArray;
          this.array.removeAt(0);
          this.overrideRevenueIdsArr.push({
            'bookedRevenueOverrideId': bookedRevenueOverrideId, 
            'deliveredRevenueOverrideId': deliveredRevenueOverrideId,
            'overrideBookedRevenue': false, 
            'overrideDeliveredRevenue': false,
            'reconciliationStatus': this.subCampaignData[i]?.reconciliationStatus ? this.subCampaignData[i].reconciliationStatus : '',
            'backGroundColor' : this.subCampaignData[i]?.reconciliationStatus ? this.setBackGroundColor(this.subCampaignData[i].reconciliationStatus) : '',
            'borderColor' : this.subCampaignData[i]?.reconciliationStatus ? this.setBackGroundColor(this.subCampaignData[i].reconciliationStatus, true) : '',
          });
          this.reconFormFields[0].disabled = true;
          this.array.push(this.fieldCS.toFormGroup(this.reconFormFields));
          if (this.reconForm && this.subCampaignData[i]) {
            this.formArr[i].data[0].controls["reconDateRange"].setValue(`${this.subCampaignData[i].startDate},${this.subCampaignData[i].endDate}`);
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
      campaign['overriddenBookedRevenue'] = formData.controls['reconciledBookedRevenue'].value;
      campaign['overrideBookedRevenue'] = this.overrideRevenueIdsArr[index].overrideBookedRevenue;

      campaign['overriddenDeliveredRevenue'] = formData.controls['reconciledDeliveredRevenue'].value;
      campaign['overrideDeliveredRevenue'] = this.overrideRevenueIdsArr[index].overrideDeliveredRevenue;
      campaign['exchangeRate'] = formData.controls['exchangeRate'].value;
      if(this.subCampaignData?.[index]?.reconciliationStatus) {
        campaign['reconciliationStatus'] = this.checkIfRevenueManuallyReconciled(formData, index, this.subCampaignData[index].reconciliationStatus);
      }
      submissionData['subCampaign'].push(campaign);
    });
    this.dataShare.setLoaderState( {loading: true, loaderPosition: 85} );
    this.service.setReconReport(this.pageId, submissionData).subscribe(res => {
      if (res) {
        this.dataShare.setLoaderState({ loading: false });
        this.displayDataChange.emit(true);
        this.reconOptionsFormLoad = false;
        this.formArr = [];
        this.overrideRevenueIdsArr = [];
        this.utilService.setToast('Recon Data Updated Successfully', 'success', { iconClass: 'icon-approved', color: '#2F325A;' });
      }
    }, err => {
      this.dataShare.setLoaderState({ loading: false });
    });
  }

  overrideRevenue(event, j, key) {
    this.overrideRevenueIdsArr[j][key] = event.target.checked;
    this.reconForm.controls[key].setValue(event.target.checked);
    if(this.formArr?.[j]?.data?.[0]?.controls?.[key]) {
      this.formArr[j].data[0].controls[key].markAsTouched();
    }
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

  setBackGroundColor(reconciliationStatus, borderColor?) {
    let color;
    switch (reconciliationStatus) {
      case ('Auto Reconciled'):
        color = borderColor ? '#19D27E' : 'rgba(25, 210, 126, 0.1)';
        break;
      case ('Manually Reconciled'):
        color = borderColor ? '#7B40FF' : 'rgba(123, 64, 255, 0.1)';
        break;
    }

    return color;
  }

  checkIfRevenueManuallyReconciled(formData, index, reconciliationStatus) {
    const subCampaignData = this.subCampaignData[index];
    let isManuallyReconciled = this.reconcileStatusObj[reconciliationStatus];
    const formValue = formData.value;
    if(!this.overrideRevenueIdsArr[index].overrideBookedRevenue && !this.overrideRevenueIdsArr[index].overrideDeliveredRevenue && reconciliationStatus === 'Not Reconciled') {
      isManuallyReconciled = this.reconcileStatusObj['Not Reconciled'];
    } else if ((formData?.controls?.['reconciledBookedRevenue'].dirty && Number(subCampaignData.overriddenBookedRevenue) !== Number(formValue['reconciledBookedRevenue']))
      || (formData?.controls?.['reconciledDeliveredRevenue'].dirty && Number(subCampaignData.overrideDeliveredRevenue) !== Number(formValue['reconciledDeliveredRevenue']))
      || (formData?.controls?.['overrideBookedRevenue'].touched || formData?.controls?.['overrideDeliveredRevenue'].touched)) {
        isManuallyReconciled = this.reconcileStatusObj['Manually Reconciled'];
    }
    return isManuallyReconciled;
  }

  onCancel() {
    this.cancelTrigger.emit(false);
  }

  ngOnDestroy() {
    sessionStorage.removeItem("recon");
  }  

  getColSize(key) {
    const data = {
      "reconDateRange": "flex-grow-1 col-12",
      "actualBookedRevenue": "col-4-5",
      "reconciledBookedRevenue": "col-7-5",
      "overrideBookedRevenue": "d-none",
      "actualDeliveredRevenue": "col-4-5",
      "reconciledDeliveredRevenue": "col-7-5",
      "overrideDeliveredRevenue": "d-none",
      "exchangeRate": "col-4-5"
    };
    return data[key];
  }
}
