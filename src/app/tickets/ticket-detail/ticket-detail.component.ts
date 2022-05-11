import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../_services/api.service';
import { FormGroup } from '@angular/forms';
import { BaseInputField } from '../../shared-module/custom-forms/base-input-field';
import { BreadcrumbService } from '../../_services/breadcrumb.service';
import { FieldControlService } from '../../shared-module/custom-forms/_service/field-control.service';
import { DataShareService } from '../../_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { Utility } from 'src/app/_helper/utils';
import { bottomHalfLoadingAnimation, titleLoadingAnimation, topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { Subscription } from 'rxjs';
import { UtilsService } from 'src/app/_services/utils.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

@Component({
  selector: 'app-ticket-detail',
  templateUrl: './ticket-detail.component.html',
  styleUrls: ['./ticket-detail.component.scss'],
  animations: [titleLoadingAnimation, topHalfLoadingAnimation, bottomHalfLoadingAnimation],
  host: {
    class: 'd-flex container-fluid'
  }
})
export class TicketDetailComponent implements OnInit, OnDestroy {
  routeSub: Subscription;
  dataSubscription: Subscription;
  reloadSubscription: Subscription;

  id: number;
  end = 4;
  page: string;
  ticketDetails: any;
  loaded: boolean = false;
  metaDataLoaded: boolean = false;
  metaData: any;
  entityData: any;
  editObject: any;
  fields = 'ticket_creation_date,expected_due_date,type,reporter,assignees,team,status,object_id,content_type_id,content_type_name,content_type,current_user_permission&depth=1';
  isFormValid = false;
  /* For Assignee and Status */
  ticketDetailForm: FormGroup = this.fieldCS.toFormGroup([]);
  dropdownField: BaseInputField<any>[];
  assigneesChangeListener;
  statusChangeListener
  metaDataConfig = {
    templateRows: 3,
    isDetailPage: true
  };

  //Mixpanel
	startTime: number;
	endTime: number;
  reloadTimelineSummary: Boolean = false;

  constructor(private route: ActivatedRoute,
    private router: Router,
    private service: ApiService,
    private fieldCS: FieldControlService,
    private dataShare: DataShareService,
    private changeDetector: ChangeDetectorRef,
    private breadcrumbService: BreadcrumbService,
    private utilService: UtilsService,
    private mixpanelService: MixpanelService) {
      this.routeSub = this.route.params.subscribe(params => {
        this.id = params['id'];
      });
      this.page = DatatableConfig.TICKET_DETAILS;
  }

  ngOnInit() {
    this.reloadSubscription = this.dataShare.getPageReload().subscribe(result => {
      if (result) {
        this.getTicketData();
        this.getDataDictsForMeta();
        this.assigneesChangeListener.unsubscribe();
        this.statusChangeListener.unsubscribe();
        this.ticketDetailForm.controls['assignees-page-dropdown'].reset();
        this.getEditObject();
      }
    });
    this.routeSub = this.route.params.subscribe(params => {
      this.id = params['id'];
      localStorage.setItem('ticketId', this.id.toString());
      this.getTicketData();
    });
    document.documentElement.style.setProperty('--cards-columns-count', '4');
    this.getForm();
    this.getEditObject();
  }

  getEditObject() {
    this.service.getTicket(this.id).subscribe(result => {
      this.editObject = result;
      this.ticketDetailForm.controls['assignees'].setValue(this.editObject['assignees']);
      this.ticketDetailForm.controls['status'].setValue(this.editObject['status']);
      this.formChangeListener();
    })
  }

  getForm() {
    this.service.getFormGroupConfiguration(this.page).subscribe(result => {
      this.dropdownField = result.results[0].fields;
      this.ticketDetailForm = this.fieldCS.toFormGroup(this.dropdownField);
    })
  }

  formChangeListener() {
    if (this.ticketDetailForm) {
      this.ticketDetailForm.statusChanges.subscribe(res => {
        if (res === 'VALID' && !this.ticketDetailForm.errors) {
          this.isFormValid = true;
        } else {
          this.isFormValid = false;
        }
      });
    }
  }

  patchTicket(data) {
    this.dataShare.setLoaderState({ loading: true });
    this.service.patchBaseURL('core/ticket/', this.id, data).subscribe(result => {
      if (result) {
        this.utilService.setToast('Ticket has been updated.','success');
      }
      this.isFormValid = false;
      this.getTicketData();
      this.reloadTimelineSummary = true;
      this.dataShare.setLoaderState({ loading: false });
    },err => {
      this.utilService.setToast('Ticket has not been updated.','failure');
      this.dataShare.setLoaderState({ loading: false });
    })
  }

  getValuesForSubmission(data) {
    Object.keys(data).forEach(key => {
      if (typeof data[key] === 'object' && !Array.isArray(data[key]) && data[key]) {
        data[key] = data[key]['id'];
      }
      if (Array.isArray(data[key]) && data[key].length > 0) {
        if (key === 'assignees') {
          data[key] = data[key].map(el => el.id);
        } else {
          data[key] = [data[key][0]['id']]
        }
      }
    })
    return data;
  }

  getParams(type) {
    switch(type) {
      case 'campaign':
        return 'id,name,lead&depth=2';
      case 'lead':
        return 'id,name,advertiser,brand&depth=1';
      case 'agency':
      case 'lineItem':
      case 'advertiser':
        return 'id,name'
    }
  }

  getTicketData() {
    this.dataSubscription = this.service.getBaseURL(`core/ticket/${this.id}/?fields=${this.fields}`).subscribe(result => {
      this.ticketDetails = result;
      this.loaded = true;
      this.reloadTimelineSummary = false;
      this.changeDetector.detectChanges();
      if (this.ticketDetails) {
        this.getDataDictsForMeta();
        // BE issue - ask to redo to avoid this
        if (this.ticketDetails['content_type']['model'] === 'lineitem') {
          this.ticketDetails['content_type']['model'] = 'lineItem';
        }
        let params = this.getParams(this.ticketDetails['content_type']['model']);
        this.service.getBaseURL(`core/${this.ticketDetails['content_type']['model']}/${this.ticketDetails['object_id']}/?fields=${params}`).subscribe(result => {
          if (result['lead']) {
            this.entityData = result['lead'];
          } else {
            this.entityData = result;
          }
          this.ticketDetails?.current_user_permission ? this.dataShare.setPermission(this.ticketDetails.current_user_permission) : '';
          this.breadcrumbService.addBreadcrumb({ type: 'Ticket Detail', label: this.entityData.name, url: this.router.url });
          this.ticketDetails['name'] = this.entityData['name'];
          this.ticketDetails['id'] = this.id;
          this.dataShare.setStickyHeaderTitle({
            'page': 'summary', 'icon': 'icon3-ticket', 'data': this.ticketDetails, 'id': this.id,
            'filterKey': 'id'
          });
        })
      } else {
        this.getDataDictsForMeta();
        this.dataShare.setStickyHeaderTitle({
          'page': 'summary', 'icon': 'icon3-ticket', 'data': this.ticketDetails, 'id': this.id,
          'filterKey': 'id'
        });
      }
    });
  }

  getDataDictsForMeta() {
    this.startTime = new Date().getTime();
    this.service.getTicketMetadata(this.id).subscribe(result => {
      this.metaData = result;
      this.metaDataLoaded = true;
      this.endTime = new Date().getTime();
      this.mixpanelWidgetEvent();
    })
  }

  submit() {    
    let changedFields = [];
    Object.keys(this.ticketDetailForm.getRawValue()).forEach(element => {
      if (this.ticketDetailForm.controls[element].touched || this.ticketDetailForm.controls[element].dirty) {
        changedFields.push(this.dropdownField.find(el => el.key === element));
      } else if (this.ticketDetailForm.controls[element].disabled) {
        changedFields.push(this.dropdownField.find(el => el.key === element));
      }
    });
    let values = this.fieldCS.toValues(changedFields, this.ticketDetailForm.getRawValue());
    if(values && Object.keys(values).length > 0) {
      this.patchTicket(values);
    }
  }


  getTitleCase(string) {
    return Utility.getTitleCase(string);
  }

	// Function for Mixpanel Tracking
	mixpanelWidgetEvent() {
		this.mixpanelService.widgetUpdated('Metadata', false, this.startTime, this.endTime);
	}

  ngOnDestroy() {
    this.routeSub.unsubscribe();
    this.dataSubscription.unsubscribe();
    this.reloadSubscription.unsubscribe();
    localStorage.removeItem('ticketId');
  }
}
