import { Component, Input, OnInit } from '@angular/core';
import { LEAD_UPLOAD_RO, TICKETS_UPLOAD, ADVERTISER_UPLOAD, AGENCY_UPLOAD, BRAND_UPLOAD, DOC_UPLOAD } from '../../upload-modal/uploadConstants';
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
    this.dataShare.setUploadModal({ 
      'isOpened': true, 
      'formGroupName': DOC_UPLOAD[this.formName], 
      'insidePane': this.fields.metaData['insidePane'] ? true : false, 
      'isChannelsComponent': this.fields.metaData['isChannelsComponent'] ? true : false 
    });
  }

}