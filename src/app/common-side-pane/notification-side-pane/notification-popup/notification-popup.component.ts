import { Component, ElementRef, Input, OnChanges, OnDestroy, OnInit, SimpleChanges, ViewChild } from '@angular/core';

@Component({
  selector: 'app-notification-popup',
  templateUrl: './notification-popup.component.html',
  styleUrls: ['./notification-popup.component.scss']
})
export class NotificationPopupComponent implements OnInit, OnChanges, OnDestroy {
  @Input() notification;
  @ViewChild('target') target: ElementRef;
  constructor(private elementRef: ElementRef) { 
    document.documentElement.style.setProperty('--margin_right', '0px');
  }

  ngOnChanges(changes: SimpleChanges) {
    if(changes?.notification && changes.notification.currentValue !== undefined) {

    }
  }
  ngOnInit(): void {
    this.notification = {"id":3571,"object_data":{"id":9017,"name":"Test_Cypress_Automation_New_Lead 2022-06-10 16:34:13"},"push_notification":{"id":314,"customFields":null,"object_state":[],"serializer_config_data":{"max_depth":2,"default_depth":0,"read_only_fields":null,"disable_update_for_fields":null},"content_type_id":1126,"content_type_name":"Push notification","current_user_permission":"admin","content_type":{"id":495,"customFields":null,"object_state":[],"serializer_config_data":{"max_depth":1,"default_depth":0,"read_only_fields":null,"disable_update_for_fields":null},"content_type_id":3,"content_type_name":"Content type","current_user_permission":"admin","name":"lead","app_label":"salesx","model":"lead"},"created_date":"2022-06-15T10:56:24.841561Z","modified_date":"2022-06-15T10:56:24.841581Z","is_deleted":false,"parsed_message":"Vishnu Vardhan K has submitted Test_Cypress_Automation_New_Lead 2022-06-10 16:34:13 to Deal.","object_id":9017,"context_json":{},"is_bulk":false,"notification_config":1},"created_date":"2022-06-15T10:56:24.951258Z","is_read":false}
  }

  ngAfterViewInit() {
    if(this.target) {
      let targetStyle =  window.getComputedStyle(this.target.nativeElement, null);
      let margin = targetStyle.getPropertyValue("margin-right");
      if(margin) {
        // add 50px  for smaller screens
        margin = margin === '0px' ? '50px' : margin;
        document.documentElement.style.setProperty('--margin_right', margin);
      }
    }
    setTimeout(() => {
      this.ngOnDestroy();
    }, 3000);
  }


  removeComp() {
    this.ngOnDestroy();
  }

  ngOnDestroy() {
    if(this.elementRef?.nativeElement) {
      this.elementRef.nativeElement.remove();
    }
  }

}
