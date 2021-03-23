import { Component, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { LEAD_UPLOAD_RO, LEAD_UPLOAD_DEAL_GRID, LEAD_UPLOAD_SUPPORTING } from '../../shared-module/upload-modal/uploadConstants';
import { CreateButton } from './createButton';

@Component({
  selector: 'app-create-button',
  templateUrl: './create-button.component.html',
  styleUrls: ['./create-button.component.scss']
})
export class CreateButtonComponent implements OnInit {
  createConfig = [];

  constructor(private dataShare: DataShareService,
    public router: Router) { }

  ngOnInit() {
    this.config(this.router.url);
    this.router.events.subscribe((val) => {
      if (val instanceof NavigationEnd) {
        this.createConfig = [];
        this.config(val.url);
      }
    });
  }

  config(url) {
    url = url.split("?")[0];
    const urls = url.split("/");
    if (Number.isInteger(Number(urls[urls.length - 1]))) {
      url = urls.splice(0, urls.length - 1).join("/");
    }
    if (url in CreateButton.createButtons) {
      this.createConfig = CreateButton.createButtons[url];
    } else {
      this.createConfig = [];
    }
  }

  toggle(key) {
    // this.addToggle = !this.addToggle;
    switch(key) {
      case 'createLineItem': 
        localStorage.removeItem('lineItem');
        this.dataShare.toggleWizardState({'open': true, 'id': null, 'type': 'lineItemWizard', 'title': 'Line Item', 'createAnother': false, 'customDisplayData': false});
        break;
      case 'uploadRODocuments':
        this.dataShare.setUploadModal({'isOpened': true, 'formGroupName': LEAD_UPLOAD_RO});
        break;
      case 'uploadDealGrid':
        this.dataShare.setUploadModal({'isOpened': true, 'formGroupName': LEAD_UPLOAD_DEAL_GRID});
        break;
      case 'uploadSupportingDocs':
        this.dataShare.setUploadModal({'isOpened': true, 'formGroupName': LEAD_UPLOAD_SUPPORTING});
        break;
      default:
        this.dataShare.toggleAddState({ 'isOpened': true, 'activeURL': this.router.url, 'key': key , 'navigationUrl' : CreateButton.navigationUrl[key]});
        break;
    }
    
  }

}
