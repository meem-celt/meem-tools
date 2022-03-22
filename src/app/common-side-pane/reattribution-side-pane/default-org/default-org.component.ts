import { Component, Input, OnInit, SimpleChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-default-org',
  templateUrl: './default-org.component.html',
  styleUrls: ['./default-org.component.scss']
})
export class DefaultOrgComponent {

  @Input() data: any;
  orgStructure = [];
  constructor(private api: ApiService) { }

  ngOnChanges(changes: SimpleChanges): void {
    if(changes.hasOwnProperty('data') && changes.data.currentValue){
      this.getAttributionOrgDetails(this.data.type.toLowerCase(),this.data.id);
    }
  }

  getAttributionOrgDetails(url,id){
    url = '/' + url + '/';
    this.api.getOrgAttributions(url,id).subscribe(result=>{
      this.orgStructure = result.org;
    })
  }

  getFormattedString(text){
    return text.replaceAll('|',', ');
  }
}
