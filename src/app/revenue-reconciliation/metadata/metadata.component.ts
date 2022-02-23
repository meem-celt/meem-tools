import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-metadata',
  templateUrl: './metadata.component.html',
  styleUrls: ['./metadata.component.scss']
})
export class MetadataComponent implements OnInit {
  metadata = [];
  loaded:boolean = false;
  constructor() {
    this.metadata = [{title:"Booked Revenue",color:"white",value:"43128988.90"},
    {title:"Gross Delivered Revenue",color:"green",value:"43128988.90"},
    {title:"Not Delivered Revenue",color:"blue",value:"43128988.90"}];
   }

  ngOnInit(): void {
    setTimeout(()=>{
      this.loaded = true
    },2000)
  }

}
