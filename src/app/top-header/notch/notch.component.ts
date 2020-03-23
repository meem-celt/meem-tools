import { Component, OnInit } from '@angular/core';
import {
  IBarChartOptions,
  IChartistAnimationOptions,
  IChartistData,
  ILineChartOptions
} from 'chartist';
import { ChartEvent, ChartType } from 'ng-chartist';
import { ApiService } from '../../_services/api.service';
import { Notch } from './notch';
// import { SharedModuleModule } from '../shared-module/shared-module.module';
// import { FormatNumberPipe } from 'src/app/_pipes/formatNumber/format-number.pipe';

@Component({
  selector: 'app-notch',
  templateUrl: './notch.component.html',
  styleUrls: ['./notch.component.scss']
})
export class NotchComponent implements OnInit {
  resultData: Notch;
  type: ChartType = 'Line';

  inventoryGraph: IChartistData = {series: []};
  impGraph: IChartistData = {series: []};

  options: ILineChartOptions = {
    height: '11px',
    width: '37px',
    low: 0,
    showArea: false,
    chartPadding: {
      top: 0,
      bottom: 0,
      left: 0,
      right: 0
    },
    axisX: {
      showGrid: false,
      showLabel: false,
      offset: 0
    },
    axisY: {
      showGrid: false,
      showLabel: false,
      offset: 0
    }
  };

  typeBar: ChartType = 'Bar';

  dataBar: IChartistData = {
    labels: ["Monday"],
    series: [
      [80], [15], [1]
    ]
  };

  optionsBar: IBarChartOptions = {
    width: '100%',
    seriesBarDistance: 10,
    horizontalBars: true,
    stackBars: true,
    reverseData: false,
    axisY: {
      offset: 0
    },
  };

  constructor(private service: ApiService) {
  }
  
  ngOnInit() {
    this.getData();
  }

  events: ChartEvent = {
    draw: (data) => {
      // console.log(data);
      if (data.type === this.type.toLowerCase()) {
        data.element.animate({
          y2: <IChartistAnimationOptions>{
            dur: '0.5s',
            from: data.y1,
            to: data.y2,
            easing: 'easeOutQuad'
          }
        });
      }
    }
  };

  eventsBar: ChartEvent = {
    draw: (data) => {
      // console.log(data);
      if (data.type === this.typeBar.toLowerCase()) {
        data.element.animate({
          y2: <IChartistAnimationOptions>{
            dur: '0.5s',
            from: data.y1,
            to: data.y2,
            easing: 'easeOutQuad'
          }
        });
      }
    }
  }
  getData(){
    this.service.getNotchData().subscribe((result) => {
      this.resultData = result;
      var impList = [];
      for(let i = 0; i < result['daily_inventory_and_impressions'].length; i++){
        impList.push(result['daily_inventory_and_impressions'][i]['impressions__sum']);
      }
      if (impList.length === 0) {
        impList = [0, 0, 0, 0 , 0];
      }
      this.impGraph.series = [impList];

      var invList = [];
      for(let i = 0; i < result['daily_inventory_and_impressions'].length; i++){
        invList.push(result['daily_inventory_and_impressions'][i]['inventory__sum']);
      }
      if (invList.length === 0) {
        invList = [0, 0, 0, 0, 0];
      }
      this.inventoryGraph.series = [invList];
    });
  }
}
