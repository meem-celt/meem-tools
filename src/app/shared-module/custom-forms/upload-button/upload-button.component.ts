import { Component, Input, OnInit } from '@angular/core';
import { LEAD_UPLOAD_RO, TICKETS_UPLOAD, ADVERTISER_UPLOAD, AGENCY_UPLOAD, BRAND_UPLOAD } from '../../upload-modal/uploadConstants';
import { FormGroup } from '@angular/forms';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-upload-button',
  templateUrl: './upload-button.component.html',
  styleUrls: ['./upload-button.component.scss']
})
export class UploadButtonComponent implements OnInit {
  @Input() fields: any;
  @Input() form: FormGroup;
  @Input() formName: string;

  constructor(private dataShare: DataShareService) { }

  ngOnInit(): void {
  }

  openUploadModal() {
    switch (this.formName) {
      case 'createLead':
        this.dataShare.setUploadModal({ 'isOpened': true, 'formGroupName': LEAD_UPLOAD_RO, 'insidePane': this.fields.metaData['insidePane'] ? true : false });
        break;
      case 'createTicket':
        this.dataShare.setUploadModal({ 'isOpened': true, 'formGroupName': TICKETS_UPLOAD, 'insidePane': this.fields.metaData['insidePane'] ? true : false });
        break;
      case 'createAdvertiser':
        this.dataShare.setUploadModal({ 'isOpened': true, 'formGroupName': ADVERTISER_UPLOAD, 'insidePane': this.fields.metaData['insidePane'] ? true : false, 'isChannelsComponent': true });
        break;
      case 'createBrand':
        this.dataShare.setUploadModal({ 'isOpened': true, 'formGroupName': BRAND_UPLOAD, 'insidePane': this.fields.metaData['insidePane'] ? true : false, 'isChannelsComponent': true });
        break;
      case 'createAgency':
        this.dataShare.setUploadModal({ 'isOpened': true, 'formGroupName': AGENCY_UPLOAD, 'insidePane': this.fields.metaData['insidePane'] ? true : false, 'isChannelsComponent': true });
        break;
    }
  }

}