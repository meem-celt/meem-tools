import { Component, OnInit, Input, ViewChild, ElementRef, HostListener, ChangeDetectorRef } from '@angular/core';
import { format } from 'date-fns';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../_services/api.service';
import { FormGroup } from '@angular/forms';
import { BaseInputField } from '../../shared-module/custom-forms/base-input-field';
import { BreadcrumbService } from '../../_services/breadcrumb.service';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';
import { FieldControlService } from '../../shared-module/custom-forms/_service/field-control.service';
import { DataShareService } from '../../_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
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
  leadData: any;
  editObject: any;
  fields = 'ticket_creation_date,expected_due_date,type,reporter,assignedTo,team,status,object_id';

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
      this.ticketDetailForm.controls['assignedTo'].setValue(this.editObject['assignedTo']);
      this.ticketDetailForm.controls['status'].setValue(this.editObject['status']);
    })
  }

  getForm() {
    this.dropdownField = [
      new TypeheadDropdownField({
        key: 'assignedTo',
        showLabel: true,
        label: 'ASSIGNEE',
        url: 'core/users/?fields=id,name&',
        placeHolder: 'Select Assignee',
        metaData: {"dark": true}
      }),
      new TypeheadDropdownField({
        key: 'status',
        showLabel: true,
        label: 'STATUS',
        url: 'core/ticketStatus/?fields=id,name&',
        placeHolder: 'Select Status',
        metaData: {"dark": true}
      }),
    ];
    this.ticketDetailForm = this.fieldCS.toFormGroup(this.dropdownField);
    this.formChangeListener();
  }

  formChangeListener() {
    // Assigned To
    this.ticketDetailForm.controls['assignedTo'].valueChanges.subscribe(value => {
      if (value.id !== this.editObject['assignedTo'].id) {
        let newObject = {...this.editObject, assignedTo: value};
        this.patchTicket(this.getValuesForSubmission(newObject));
      }
    })

    // Status 
    this.ticketDetailForm.controls['status'].valueChanges.subscribe(value => {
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
          msg: 'Documents have been uploaded.',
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
        data[key] = [data[key][0]['id']]
      }
    })
    return data;
  }

  getTicketData() {
    this.dataSubscription = this.service.getTicketMetadata(this.id, this.fields).subscribe(result => {
      this.ticketDetails = result;
      this.loaded = true;
      this.changeDetector.detectChanges();
      if (this.ticketDetails) {
        this.metaData = this.getDataDictsForMeta(this.ticketDetails);
        this.metaDataLoaded = true;
        this.service.getLeadCaptionData(this.ticketDetails['object_id']).subscribe(result => {
          this.leadData = result;
          this.breadcrumbService.addBreadcrumb({ type: 'Ticket Detail', label: this.leadData.name, url: this.router.url });
          this.ticketDetails['name'] = this.leadData['name'];
          this.dataShare.setStickyHeaderTitle({
            'page': 'summary', 'icon': 'icon2-leads', 'data': this.ticketDetails, 'id': this.id,
            'filterKey': 'id'
          });
        })
      }
    });
  }

  getDataDictsForMeta(data) {
    let dict = [];
    Object.keys(data).forEach(key => {
      let obj = {};
      if (data[key] && typeof data[key] === 'object') {
        obj = { name: this.getTitleCase(key), value: data[key]['name'] };
      } else if (typeof data[key] === 'string'){
        obj = { name: this.getTitleCase(key), value: format(new Date(data[key]), "dd MMM").concat(" '", format(new Date(data[key]), "yy")) };
      } else if (typeof data[key] === 'number') {
        obj = { name: this.getTitleCase(key), value: data[key] }
      } else if (!data[key]) {
        obj = { name: this.getTitleCase(key), value: '-' }
      }
      dict.push(obj);
    })
    return dict;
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

}
