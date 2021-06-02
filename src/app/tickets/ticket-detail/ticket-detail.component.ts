import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../_services/api.service';
import { FormGroup } from '@angular/forms';
import { BaseInputField } from '../../shared-module/custom-forms/base-input-field';
import { BreadcrumbService } from '../../_services/breadcrumb.service';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';
import { FieldControlService } from '../../shared-module/custom-forms/_service/field-control.service';
import { DataShareService } from '../../_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { MultiSelectTypeheadDropdownField } from '../../shared-module/custom-forms/multi-select-typehead-drop-down/multi-select-typehead-dropdown-field';
import { TypeheadDropdownField } from '../../shared-module/custom-forms/typehead-dropdown/typehead-dropdown-field';
import { bottomHalfLoadingAnimation, titleLoadingAnimation, topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { Subscription } from 'rxjs';
@Component({
  selector: 'app-ticket-detail',
  templateUrl: './ticket-detail.component.html',
  styleUrls: ['./ticket-detail.component.scss'],
  animations: [titleLoadingAnimation, topHalfLoadingAnimation, bottomHalfLoadingAnimation],
  host: {
    class: 'd-flex container-fluid'
  }
})
export class TicketDetailComponent implements OnInit {

  routeSub: Subscription;
  dataSubscription: Subscription;

  id: number;
  end = 4;
  page: string;
  ticketDetails: any;
  paneKey: any;
  loaded: boolean = false;
  editButtonToggle: boolean = false;
  metaDataLoaded: boolean = false;
  metaData: any;
  entityData: any;
  editObject: any;
  fields = 'ticket_creation_date,expected_due_date,type,reporter,assignees,team,status,object_id,content_type&depth=1';

  /* For Assignee and Status */
  ticketDetailForm: FormGroup = this.fieldCS.toFormGroup([]);
  dropdownField: BaseInputField<any>[];

  constructor(private route: ActivatedRoute,
    private router: Router,
    private service: ApiService,
    private snackbarService: SnackbarService,
    private fieldCS: FieldControlService,
    private dataShare: DataShareService,
    private changeDetector: ChangeDetectorRef,
    private breadcrumbService: BreadcrumbService) {
      this.page = DatatableConfig.TICKET_DETAILS;
      this.dataShare.toggleEditPencilTopHeaderState(true);
      this.dataShare.getToggleEditPaneState().subscribe(result => {
        if (this.router.url === result['activeURL']) {
            this.editButtonToggle = result['isOpened'];
        }
    });
  }

  ngOnInit() {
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
      this.ticketDetailForm.controls['assignees-page-dropdown'].setValue(this.editObject['assignees']);
      this.ticketDetailForm.controls['status-page-dropdown'].setValue(this.editObject['status']);
      this.formChangeListener();
    })
  }

  getForm() {
    this.dropdownField = [
      new MultiSelectTypeheadDropdownField({
        key: 'assignees-page-dropdown',
        showLabel: true,
        label: 'ASSIGNEES',
        url: 'core/users/get_org_display_names/?',
        placeHolder: 'Select Assignee',
        metaData: {"width": {"max-width": "100%", "width": "450px"}, "dark": true}
      }),
      new TypeheadDropdownField({
        key: 'status-page-dropdown',
        showLabel: true,
        label: 'STATUS',
        url: 'core/ticketStatus/?fields=id,name&',
        placeHolder: 'Select Status',
        metaData: {"dark": true}
      }),
    ];
    this.ticketDetailForm = this.fieldCS.toFormGroup(this.dropdownField);
  }

  formChangeListener() {
    // Assigned To
    this.ticketDetailForm.controls['assignees-page-dropdown'].valueChanges.subscribe(value => {
      if (value && value.length) {
        let newObject = {...this.editObject, assignees: value};
        this.patchTicket(this.getValuesForSubmission(newObject));
      }
    })

    // Status 
    this.ticketDetailForm.controls['status-page-dropdown'].valueChanges.subscribe(value => {
      if (value.id !== this.editObject['status'].id) {
        let newObject = {...this.editObject, status: value};
        this.patchTicket(this.getValuesForSubmission(newObject));
      }
    })
  }

  patchTicket(data) {
    this.service.patchBaseURL('core/ticket/', this.id, data).subscribe(result => {
      if (result) {
        this.snackbarService.add({
          msg: 'Ticket has been updated.',
          action: [
            {
              text: "Close",
              onClick: () => {
                this.snackbarService.clear();
              }
            }],
          timeout: 2000
        });
      }
      this.getTicketData();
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
          this.breadcrumbService.addBreadcrumb({ type: 'Ticket Detail', label: this.entityData.name, url: this.router.url });
          this.ticketDetails['name'] = this.entityData['name'];
          this.dataShare.setStickyHeaderTitle({
            'page': 'summary', 'icon': 'icon3-ticket', 'data': this.ticketDetails, 'id': this.id,
            'filterKey': 'id'
          });
        })
      }
    });
  }

  getDataDictsForMeta() {
    this.service.getTicketMetadata(this.id).subscribe(result => {
      this.metaData = result;
      this.metaDataLoaded = true;
    })
  }

  getTitleCase(string) {
    return string
      .replace(/([a-z])([A-Z])/g, function (allMatches, firstMatch, secondMatch) {
        return firstMatch + " " + secondMatch;
      })
      .toLowerCase()
      .replace(/([ -_]|^)(.)/g, function (allMatches, firstMatch, secondMatch) {
        return (firstMatch ? " " : "") + secondMatch.toUpperCase();
      });
  }

  ngOnDestroy() {
    localStorage.removeItem('ticketId');
  }
}