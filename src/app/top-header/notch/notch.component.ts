import { Component, ViewChild, ElementRef, OnInit } from '@angular/core';
import {
  IChartistAnimationOptions,
  IChartistData,
  ILineChartOptions
} from 'chartist';
import { ChartEvent, ChartType } from 'ng-chartist';
import { ApiService } from '../../_services/api.service';
import { Notch } from './notch';

@Component({
  selector: 'app-notch',
  templateUrl: './notch.component.html',
  styleUrls: ['./notch.component.scss']
})
export class NotchComponent implements OnInit{
  isTooltip:Boolean = false;
  resultData: Notch;
  type: ChartType = 'Line';

  inventoryGraph: IChartistData = { series: [] };
  impGraph: IChartistData = { series: [] };
  ran = false;
  length = 7;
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
      labelInterpolationFnc: function(value, index, label) {
        const date = new Date(value.toString());
        if (index === 0 || index === label.length - 1) {
          return date.getDate() + '\n' + new Intl.DateTimeFormat('en', { month: 'short' }).format(date).toUpperCase();
        }
        return date.getDate();
      }
    },
  };

  constructor(private service: ApiService) {
    this.getData();
  }

  ngOnInit() {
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
      this.barData.target = Math.round((data.target / max) * 100);
      this.barData.delivered = Math.round((data.delivered / max) * 100);
      this.barData.booked = Math.round((data.booked / max) * 100);
    }
  }

  getData() {
    this.service.getNotchData().subscribe((result) => {
      this.resultData = result;
      this.getWidth();
      this.hoverGraphData.labels = result['daily_inventory_and_impressions'].map(data=>data.day);
      var impList = result['daily_inventory_and_impressions'].map(data=>data.impressions__sum);
      var invList = result['daily_inventory_and_impressions'].map(data=>data.inventory__sum);

      this.impGraph.series = [impList];
      this.inventoryGraph.series = [invList];
      this.length = impList.length;
      const impData = {'name': 'impression', 'data': impList};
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

  showTooltip() {
    this.isTooltip = true;;
  }

  hideTooltip() {
    this.isTooltip = false;
  }
}

