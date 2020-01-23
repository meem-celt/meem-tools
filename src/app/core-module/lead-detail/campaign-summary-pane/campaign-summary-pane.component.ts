import { Component, OnInit} from '@angular/core';
import { ApiService } from '../../../_services/api.service'


@Component({
  selector: 'app-campaign-summary-pane',
  templateUrl: './campaign-summary-pane.component.html',
  styleUrls: ['./campaign-summary-pane.component.scss']
})
export class CampaignSummaryPaneComponent implements OnInit {
  data: any;
  count: any;
  constructor(private service: ApiService) { }

  ngOnInit() {
    this.getData()
  }

  getData() {
    // this.service.getGoalSummaryPane().subscribe(result => {
    //   this.data = result;
    //   if(result){
    //     this.count = result.length;
    //   }
    //
    // });
  }

  getBackGroundColor(data: any){
    if(data.state=="Paused"){
      return "#e4e7ff";
    }
    else if(data.state=="Live"){
      return "#ddfaed";
    }
    else if(data.state=="Completed"){
      return "#eeeff5";
    }
  }

  getTextColor(data: any){
    if(data.state=="Paused"){
      return "##051bc8";
    }
    else if(data.state=="Live"){
      return "#00a359";
    }
    else if(data.state=="Completed"){
      return "#636681";
    }
  }

}
