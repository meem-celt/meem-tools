import { Input } from '@angular/core';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { BsModalService } from 'ngx-bootstrap/modal';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-wizard-main',
  templateUrl: './wizard-main.component.html',
  styleUrls: ['./wizard-main.component.scss']
})
export class WizardMainComponent implements OnInit {
  @Input() name: string;
  @Input() id;

  wizardData: any;
  wizardTitle: string;
  wizardTabs: any;
  wizardRedirectionURL: string;
  targetingType: string;
  constructor(private modalService: BsModalService,
    private snackBarService: SnackbarService,
    private router: Router,
    private service: ApiService,
    private utilService: UtilsService,
    private dataShare: DataShareService) { }

  ngOnInit(): void {
    this.getTabs(this.name);
  }
  
  getTabs(pageName) {
    console.log(pageName)
    this.service.getTabConfiguration(pageName).subscribe((result) => {
      if (Array.isArray(result) && result.length > 0) {
        this.wizardData = result[0];
        this.wizardTitle = result[0]['title'];
        this.wizardTabs = result[0].tab;
        this.wizardRedirectionURL = result[0].redirectionURL;
        this.targetingType = result[0]['meta'] && result[0]['meta']['type'] ? result[0]['meta']['type'] : ''
      //  this.changeTab(true);
       // this.setWizardData();
      }
    });
  }
}
