import { Component, Input, OnChanges, SimpleChanges,OnInit } from '@angular/core';
import { event } from '@fullstory/browser';

@Component({
  selector: 'app-popup-info',
  templateUrl: './popup-info.component.html',
  styleUrls: ['./popup-info.component.scss']
})
export class PopupInfoComponent implements OnChanges {
  @Input() data: any= {};
  popUpHeading: any;
  columnHeading: any[];
  values: any[];
  isShowPopUp;
  currency;
  theme;
  left;
  top;


  constructor() { }
  ngOnChanges(changes: SimpleChanges): void {
     if(this.data){
      this.setPopUpData();      
     }     
     
  }
 
  setPopUpData(){
   this.popUpHeading=this.data['popUpHeading'];
   this.columnHeading=this.data['columnHeading'];
   this.values=this.data['values'];
   this.theme=this.data['theme'];
   this.currency = this.data['currency'];
  }

  getXYCordinates(event){
    if(this.data.datatable){
      this.top='auto';
    }else{
      this.top = event.clientY;
    }
  }
}




