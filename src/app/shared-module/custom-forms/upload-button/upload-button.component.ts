import { Component, Input, OnInit, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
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
  pageId;
  private routeSub: Subscription;


  constructor(private dataShare: DataShareService,
    private service: ApiService,
    private route: ActivatedRoute,) { 
    this.dataShare.getUploadDocsInfo().subscribe(result => {
      this.uploadDocsInfo = result;
    });   
  }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges) {
    //  if(changes.uploadDocsLength && changes.uploadDocsLength.currentValue && changes.uploadDocsLength.currentValue !== undefined) {
    //   console.log(changes)
    //  }
  }

  ngAfterViewInit() {
    if(this.fields && this.fields['metaData'] && !this.fields['metaData']['hiddenOnEdit']) {
         if(this.fields.url) {
          this.routeSub = this.route.params.subscribe(params => {
            if (params['id']) {
              this.pageId = params['id'];
            }
          });
          this.service.getAllGenericDocs(this.fields.url, this.pageId).subscribe(result => {
            if(result && result.results) {
              console.log(result.results);
              this.dataShare.setUploadDocsInfo(result.results);
            }
          });
         }
    }
  }

  openUploadModal() {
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

  ngOnDestroy() {
    if (this.routeSub) {
      this.routeSub.unsubscribe();
    }
  }
}