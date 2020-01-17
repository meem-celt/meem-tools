import { Component, OnInit } from '@angular/core';

@Component({
    selector: 'metadata',
    templateUrl: './metadata.component.html',
    styleUrls: ['./metadata.component.scss']
})

export class LeadMetadataComponent implements OnInit{
    data_list: any[];
    temp: any[];
    expand = false;
    end = 11;
    constructor() { this.data_list = [{key: 'NAME', value: 'Cool Shit'},
                                      {key: 'NAME2', value: 'Cool Shit2'},
                                      {key: 'NAME3', value: 'Cool Shit3'},
                                      {key: 'NAME4', value: 'Cool Shit4'},
                                      {key: 'NAME5', value: 'Cool Shit5'},
                                      {key: 'NAME6', value: 'Cool Shit6'},
                                      {key: 'NAME7', value: 'Cool Shit7'},
                                      {key: 'NAME8', value: 'Cool Shit8'},
                                      {key: 'NAME9', value: 'Cool Shit9'},
                                      {key: 'NAME10', value: 'Cool Shit10'},
                                      {key: 'NAME11', value: 'Cool Shit11'},
                                      {key: 'NAME12', value: 'Cool Shit12'},
                                      {key: 'NAME13', value: 'Cool Shit13'},
                                      {key: 'NAME14', value: 'Cool Shit14'},
                                      {key: 'NAME15', value: 'Cool Shit15'}]}


    ngOnInit() {

    }

    expandView(event) {
      this.expand = !this.expand;
      if (this.expand) {
        this.end = this.data_list.length;
      } else {
        this.end = 11;
      }
    }
}
