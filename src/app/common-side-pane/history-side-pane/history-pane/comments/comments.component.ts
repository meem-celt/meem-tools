import { ChangeDetectorRef, Component, ElementRef, Input, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { Utility } from 'src/app/_helper/utils';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-comments',
  templateUrl: './comments.component.html',
  styleUrls: ['./comments.component.scss']
})
export class CommentsComponent implements OnInit {
  @ViewChild('scrollMe') private myScrollContainer: ElementRef;
  @Input() tab: any;
  @Input() detailsData: any;
  @Input() expandSidePane: any;
  resetField=false;
  fields: any[] = [];
  comments: any[] = [];
  form: any;
  user: any;
  loaded:boolean;
  disableScrollDown: boolean = false;
  commentStatus:any;
  formName='';
  status:any;
  button: string;
  contentType: any = {};

  constructor(private api: ApiService,
    private cdr: ChangeDetectorRef,
    private fieldCS: FieldControlService,
    private utilService: UtilsService,
    public dataShare: DataShareService) {
      this.getUserProfile();
     }

  ngOnInit(): void {
    this.form = this.fieldCS.toFormGroup([]);
    this.commentStatus = {
      "Approved": { icon: "icon-approved", text: "Approved", type: "pipeline" },
      "Rejected": { icon: "icon3-rejected", text: "Rejected", type: "pipeline" }
    }
  }
   
  ngOnChanges(changes: SimpleChanges) {
    if (changes.tab.currentValue) {
      this.dataShare.setLoaderState({ loading: true, loaderPosition: this.expandSidePane ? 80 : 85 });
      this.loaded = false;
      this.getCommments();
      this.getContentType();
    }
  }
  
  ngAfterViewInit() {
    if (this.tab && this.tab.formGroup) {
      this.button = (this.tab.meta && this.tab.meta.hasOwnProperty('button') && this.tab.meta['button'].length>0) ? this.tab.meta['button'] : 'Comments'
      this.formName = this.tab.formGroup
      this.getFormConfigurations(this.formName);
    }
  }

  ngAfterViewChecked() {        
    this.scrollToBottom();        
  }

  reset() {
    this.resetField= true;
    setTimeout(()=>{
      this.resetField= false;
    },50)
    this.form.reset();
  }

  getFormConfigurations(formName): void {
    this.api.getFormGroupConfiguration(formName).toPromise().then(result => {
      if(result.results && result.results.length>0 && result.results[0].fields){
        this.fields = this.fieldCS.toExistingFormFieldObjects(this.fields, result.results[0].fields);
        this.form = this.fieldCS.toExistingGroup(this.form, this.fields);
      }
    },(error) => {
      this.utilService.setErrors(error);
    });
  }

  getUserProfile() {
    this.api.getUserProfileDetails().subscribe(user => {
      this.user = user;
    });
  }

  getCommments() {
    this.api.getBaseURL(this.tab.countEndPoint).subscribe((result)=>{
      this.comments = result;
      this.comments.forEach(element => {
        element['background_color'] = Utility.convertStrToHexColorCode(element['user_name']);
        element['logo'] = element['logo']?element['logo']:'';
        if(element.hasOwnProperty('tag_names') && element.tag_names.length>0){
          element['status'] = this.commentStatus[element.tag_names[0]];
        } 
      });
      this.dataShare.setLoaderState({ loading: false });
      this.loaded = true;
    },(error)=>{
      this.dataShare.setLoaderState({ loading: false });
    })
  }

  getContentType() {
    this.api.getBaseURL(this.tab.countEndPoint.replace("comments/", "")).subscribe((result)=>{
      if(result?.content_type_id && result?.content_type_name)
      this.contentType['id'] = result?.content_type_id;
      this.contentType['name'] = result?.content_type_name;
    })
  }

  scrollToBottom(): void {
    if (!this.disableScrollDown && this.myScrollContainer) {
      this.myScrollContainer.nativeElement.scrollTop = this.myScrollContainer.nativeElement.scrollHeight;
    }
  }

  onScroll(){
    this.disableScrollDown = true;
  }

  commentActions(id,action) {
    const helper: { [key: string]: boolean } = {
      'delete':this.openConfirmModal(id,'Delete')
    }
    helper[action] || "";
  }

  delete(id){
    this.api.deleteComment(id).subscribe((result: any) => {
      const index: number = this.comments.findIndex(ele=> ele.id==id);
      if (index !== -1) {
          this.comments.splice(index, 1);
      } 
      this.getCommments();
    },(error)=>{});
    this.dataShare.closeDialogBox();
  }

  onSubmit() {
    if (this.form && this.form.valid) {
      let data;
      if (this.form.value.comments) {
        this.detailsData['content_type_id'] = this.detailsData['content_type_id'] || this.contentType['id'];
        this.detailsData['content_type_name'] = this.detailsData['content_type_name'] || this.contentType['name'];
        data = { "content_type": this.detailsData['content_type_id'] ? this.detailsData['content_type_id'] : '', "object_id": this.detailsData['id'], "comment": this.form.value.comments, "user": this.user ? this.user['id'] : '',logo:this.user['logo']?this.user['logo']:'' }
      }
      if (data) {
        this.api.addGenericComment(data).subscribe((result: any) => {
          result['background_color'] = Utility.convertStrToHexColorCode(result['user_name']);
          result['logo'] = result['logo'] ? result['logo'] : this.user['logo'] ? this.user['logo'] : '';
          this.disableScrollDown = false;
          this.reset();
          this.getCommments();
          this.scrollToBottom();
        }, (error: any) => {
        })
      }
    }
  }

  openConfirmModal(id,buttonName) {
    let confirmModalText,submitText,approverAction='';
    switch (buttonName) {
      case ('Delete'):
        confirmModalText = 'Are you sure you want to delete!';
        submitText = 'Delete';
        break;
    }
    this.dataShare.showDialogBox({
      icon: 'icon2-warning',
      title: submitText + ' Confirmation',
      message: confirmModalText,
      actions: [
        {
          text: 'Cancel',
          class: "btn btn-light btn-lg sbh-14 d-color mr-2",
          onClick: () => {}
        }, {
          text: submitText,
          class: "btn btn-primary sbh-14 btn-lg",
          closeable: false,
          onClick: () => {
            this.delete(id);
          }
        }
      ]
    });
    return true;
  }

}
