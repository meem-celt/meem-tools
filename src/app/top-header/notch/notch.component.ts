import { Component, OnInit } from '@angular/core';
import {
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

  inventoryGraph: IChartistData = { series: [] };
  impGraph: IChartistData = { series: [] };
  ran = false;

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

  hoverGraphData: IChartistData = {
    labels: ['25', '26', '27', '28', '29', '30', '01'],
    series: [{
      name: 'impression',
      data: [12, 9, 7, 8, 5, 15, 3]
    }, {
      name: 'inventory',
      data: [2, 1, 3.5, 7, 3, 6, 18]
    }]
  };

  hoverGraphOptions: ILineChartOptions = {
    fullWidth: true,
    chartPadding: {
      right: 20,
      left: 5
    },
    series: {
      'impression': {
        lineSmooth: false
      }, 'inventory': {
        lineSmooth: false
      }
    },
    axisY: {
      labelInterpolationFnc: function(value) {
        return (value).toLocaleString('en-US', {minimumIntegerDigits: 2, useGrouping:false}).toString() + "M";
      }
    },
    axisX: {
      labelInterpolationFnc: function(value, index) {
        if (index === 0 || index === 6) {
          return value.toString() + '\n' + 'Oct';
        }
        return value;
      }
    }
  };

  constructor(private service: ApiService) {
  }

  ngOnInit() {
    this.getData();
  }

  events: ChartEvent = {
    draw: (data) => {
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

  getData() {
    this.service.getNotchData().subscribe((result) => {
      this.resultData = result;
      var impList = [];
      for (let i = 0; i < result['daily_inventory_and_impressions'].length; i++) {
        impList.push(result['daily_inventory_and_impressions'][i]['impressions__sum']);
      }
      if (impList.length === 0) {
        impList = [0, 0, 0, 0, 0];
      }
      this.impGraph.series = [impList];

      var invList = [];
      for (let i = 0; i < result['daily_inventory_and_impressions'].length; i++) {
        invList.push(result['daily_inventory_and_impressions'][i]['inventory__sum']);
      }
      if (invList.length === 0) {
        invList = [0, 0, 0, 0, 0];
      }
      this.inventoryGraph.series = [invList];
    }, error => {
      console.log(error);
      if (!this.ran) {
        this.ran = true;
        this.getData();
      }
    });
  }
}

