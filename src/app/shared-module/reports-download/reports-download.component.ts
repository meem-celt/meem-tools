import { Component, OnInit, Output, EventEmitter, HostListener } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BaseInputField } from '../custom-forms/base-input-field';
import { FieldControlService } from '../custom-forms/_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';
import { TypeheadDropdownField } from '../custom-forms/typehead-dropdown/typehead-dropdown-field';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-reports-download',
  templateUrl: './reports-download.component.html',
  styleUrls: ['./reports-download.component.scss']
})
export class ReportsDownloadComponent implements OnInit {
  @Output() public closePane = new EventEmitter<boolean>();
  contextualReportsPages = ['leadDetail', 'campaignDetail'];
  isContextualReportPage = false;
  contextualReportParams: any;
  contextualPageName: string;
  showAllReport = false;

  constructor(private router:Router) {}

  ngOnInit() {
    const currentUrl = this.router.url.split('/');
    if (this.contextualReportsPages.includes(currentUrl[currentUrl.length - 2])) {
      this.isContextualReportPage = true;
      this.contextualReportParams = {'page': currentUrl[currentUrl.length - 2], 'id': currentUrl[currentUrl.length - 1]};
    }
  }

  call(event) {
    console.log(event);
  }
  

  close() {
    this.closePane.emit(false);
  }

  openPane() {
    this.closePane.emit(true);
  }

  

}
