import { ChangeDetectorRef, Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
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
  fields: any[] = [];
  comments: any[] = [];
  form: any;
  user: any;
  loaded:boolean;
  disableScrollDown: boolean = false;
  constructor(private api: ApiService,
    private cdr: ChangeDetectorRef,
    private fieldCS: FieldControlService,
    private utilService: UtilsService,
    public dataShare: DataShareService) {
      this.getUserProfile();
     }

  ngOnInit(): void {
    this.form = this.fieldCS.toFormGroup([]);
  }
   
  ngAfterViewInit() {
    this.dataShare.setLoaderState({ loading: true, loaderPosition: 80 });
    this.loaded = false;
    if(this.tab && this.tab.formGroup){
      this.getFormConfigurations(this.tab.formGroup);
    }
    this.getCommments();
  }

  ngAfterViewChecked() {        
    this.scrollToBottom();        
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
    this.api.getComments(this.tab.countEndPoint).subscribe((result)=>{
      this.comments = result;
      console.log(result)
      this.comments.forEach(element => {
        element['background_color'] = this.convertStrToHexColorCode(element['user_name']);
        element['logo'] = element['logo']?element['logo']:'';
      });
      this.dataShare.setLoaderState({ loading: false });
      this.loaded = true;
    },(error)=>{
      this.dataShare.setLoaderState({ loading: false });
    })
  }

  convertStrToHexColorCode(str: string) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    let colour = '#';
    for (let i = 0; i < 3; i++) {
      var value = (hash >> (i * 8)) & 0xFF;
      colour += ('00' + value.toString(16)).substr(-2);
    }
    return colour;
  }

  getRandomColor() {
    let colors = ['#FF5252', '#FF9800', '#FCD740',
                  '#19D27E', '#37DEFC', '#7B40FF',
                  '#FC4DC5'];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  scrollToBottom(): void {
    if (!this.disableScrollDown && this.myScrollContainer) {
      this.myScrollContainer.nativeElement.scrollTop = this.myScrollContainer.nativeElement.scrollHeight;
    }
  }

  onScroll(){
    this.disableScrollDown = true;
  }

  onSubmit() {
    if (this.form && this.form.valid) {
      let data;
      if (this.form.value.comments) {
        data = { "content_type": this.detailsData['content_type_id'] ? this.detailsData['content_type_id'] : '', "object_id": this.detailsData['id'], "comment": this.form.value.comments, "user": this.user ? this.user['id'] : '' }
      }
      if (data) {
        this.api.addGenericComment(data).subscribe((result: any) => {
          result['background_color'] = this.getRandomColor();
          result['logo'] = result['logo'] ? result['logo'] : '';
          this.comments.push(result);
          this.disableScrollDown = false;
          this.scrollToBottom();
        }, (error: any) => {
          console.log(error);
        })
      }
    }
  }
}
