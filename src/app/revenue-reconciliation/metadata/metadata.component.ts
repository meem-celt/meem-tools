import { Component, Input, OnInit, SimpleChange, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-metadata',
  templateUrl: './metadata.component.html',
  styleUrls: ['./metadata.component.scss']
})
export class MetadataComponent {
  @Input() metaData:any;
  widgets = [];
  loaded:boolean = false;
  constructor() {
    // this.metadata = [{title:"Booked Revenue",color:"white",value:"43128988.90"},
    // {title:"Gross Delivered Revenue",color:"green",value:"43.90 M"},
    // {title:"Not Delivered Revenue",color:"blue",value:"43128988.90"}];
   }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.metaData.currentValue) {
      this.metaData = this.metaData.dataDict;
      this.metaData.sort((a, b) => a.pos - b.pos);
      this.metaData.map(ele=>ele['value']="1000000.90");
      this.widgets = this.metaData;
      this.loaded = true;
    }
    console.log(this.widgets)
  }
}
