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

  rangeDates = [];
  barData = {
    'target': 0,
    'booked': 0,
    'delivered': 0
  }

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
    series: [],
    labels: []
    // labels: ['25', '26', '27', '28', '29', '30', '01'],
    // series: [{
    //   name: 'impression',
    //   data: [12, 9, 7, 8, 5, 15, 3]
    // }, {
    //   name: 'inventory',
    //   data: [2, 1, 3.5, 7, 3, 6, 18]
    // }]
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
          return new Date(value).getDate() + '\n' + new Intl.DateTimeFormat('en', { month: 'short' }).format(value);
        }
        return new Date(value).getDate();
      }
    }
  };

  constructor(private service: ApiService) {
    this.getDateBetween();
  }

  ngOnInit() {
    this.getData();
  }

  getDateBetween() {
    for(let i=0; i<7; i++) {
      let today = new Date();
      this.rangeDates.push(new Date(today.setDate(today.getDate() - i)));
    }
    this.hoverGraphData.labels = this.rangeDates;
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

  getWidth() {
    const data = {
      'target': this.resultData.target,
      'booked': this.resultData.booked_revenue,
      'delivered': this.resultData.delivered_revenue
    }
    let max = 0;
    for (let d in data) {
      if (data[d] > max) {
        max = data[d];
      }
    }
    if (max > 0) {
      this.barData.target = (data.target / max) * 100;
      this.barData.delivered = (data.delivered / max) * 100;
      this.barData.booked = (data.booked / max) * 100;
    }
  }

  getData() {
    this.service.getNotchData().subscribe((result) => {
      this.resultData = result;
      this.getWidth();
      var impList = [];
      for (let i = 0; i < result['daily_inventory_and_impressions'].length; i++) {
        impList.push(result['daily_inventory_and_impressions'][i]['impressions__sum']);
      }
      if (impList.length === 0) {
        impList = [0, 0, 0, 0, 0, 0, 0];
      }
      this.impGraph.series = [impList];
      const impData = {'name': 'impression', 'data': impList};
      
      var invList = [];
      for (let i = 0; i < result['daily_inventory_and_impressions'].length; i++) {
        invList.push(result['daily_inventory_and_impressions'][i]['inventory__sum']);
      }
      if (invList.length === 0) {
        invList = [0, 0, 0, 0, 0, 0, 0];
      }
      this.inventoryGraph.series = [invList];
      const invData = {'name': 'inventory', 'data': invList};
      this.hoverGraphData.series = [impData, invData];
    }, error => {
      console.log(error);
      if (!this.ran) {
        this.ran = true;
        this.getData();
      }
    });
  }
}

