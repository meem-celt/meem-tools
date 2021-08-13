import { Component, Input, OnInit, SimpleChanges } from '@angular/core';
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
  uploadDocsInfo;
  currentDocArray = [];

  constructor(private dataShare: DataShareService) { 
    this.dataShare.getUploadDocsInfo().subscribe(result => {
      this.uploadDocsInfo = result;
    });   
  }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges) {
     console.log(changes)
    //  if(changes.uploadDocsLength && changes.uploadDocsLength.currentValue && changes.uploadDocsLength.currentValue !== undefined) {
    //   console.log(changes)
    //  }
  }

  openUploadModal() {
    console.log(this.form)
    console.log(this.uploadFormGroup)
    console.log(this.formName)
    // console.log(this.form.controls[this.fields.key])
    // console.log(this.uploadFormGroup)
    // console.log(this.uploadDocsLength)
    // console.log("cfvgbhnj")
    this.dataShare.setUploadModal({ 
      'isOpened': true, 
      'formGroupName': this.uploadFormGroup, 
      'insidePane': this.fields.metaData['insidePane'] ? true : false, 
      'isChannelsComponent': this.fields.metaData['isChannelsComponent'] ? true : false 
    });
  }

  openFilePreviewModal(index) {
    this.dataShare.setFilePreviewModalState({ state: true, index });
    this.currentDocArray = this.uploadDocsInfo;
  }

}