import { Component, Input, OnInit } from '@angular/core';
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
  @Input() uploadFormGroup: string;

  constructor(private dataShare: DataShareService) { }

  ngOnInit(): void {
  }

  openUploadModal() {
    this.dataShare.setUploadModal({ 
      'isOpened': true, 
      'formGroupName': this.uploadFormGroup, 
      'insidePane': this.fields.metaData['insidePane'] ? true : false, 
      'isChannelsComponent': this.fields.metaData['isChannelsComponent'] ? true : false 
    });
  }

}