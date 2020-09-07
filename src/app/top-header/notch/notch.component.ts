import { Component, ViewChild, ElementRef, OnInit } from '@angular/core';
import {
  IChartistAnimationOptions,
  IChartistData,
  ILineChartOptions,
  FixedScaleAxis
} from 'chartist';
import { ChartEvent, ChartType } from 'ng-chartist';
import { ApiService } from '../../_services/api.service';
import { Notch } from './notch';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';

@Component({
  selector: 'app-notch',
  templateUrl: './notch.component.html',
  styleUrls: ['./notch.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class NotchComponent {
  isTooltip:Boolean = false;
  resultData: Notch;
  type: ChartType = 'Line';

  inventoryGraph: IChartistData = { series: [] };
  impGraph: IChartistData = { series: [] };
  ran = false;
  length = 7;
  rangeDates = [];
  currencyFormat: string;

  barData = {
    'target': 0,
    'booked': 0,
    'delivered': 0
  }

  options: ILineChartOptions = {
    height: '8px',
    width: '48px',
    low: 0,
    showArea: false,
    chartPadding: {
      top: 0,
      bottom: 0,
      left: 2,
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
  loaded = false;

  hoverGraphData: IChartistData = {
    series: [],
    labels: []
  };

  hoverGraphOptions: ILineChartOptions = {
    fullWidth: true,
    series: {
      'impression': {
        lineSmooth: false
      }, 'inventory': {
        lineSmooth: false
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

  constructor(private service: ApiService,
    private preference: PrefrencesService) {
    this.getData();
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
    });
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
      this.barData.target = Math.round((Number(data.target) / max) * 100);
      this.barData.delivered = Math.round((Number(data.delivered) / max) * 100);
      this.barData.booked = Math.round((Number(data.booked) / max) * 100);
    }
  }

  getData() {
    this.service.getNotchData().subscribe((result) => {
      result = {"new_campaigns": 0, "delivered_revenue": 235392641, "booked_revenue": 238681165, "target": 238768312, "impressions": 26665293, "inventory": 39374200, "fill_rate": 0, "daily_inventory_and_impressions": [{"day": "2020-08-29", "impressions__sum": 37750, "inventory__sum": 71577}, {"day": "2020-08-30", "impressions__sum": 25383, "inventory__sum": 36432}, {"day": "2020-08-31", "impressions__sum": 70298, "inventory__sum": 148376}, {"day": "2020-09-01", "impressions__sum": 153869, "inventory__sum": 159063}, {"day": "2020-09-02", "impressions__sum": 95453, "inventory__sum": 105335}, {"day": "2020-09-03", "impressions__sum": 153103, "inventory__sum": 164362}, {"day": "2020-09-04", "impressions__sum": 95553, "inventory__sum": 152184}]}
      this.resultData = result;
      this.getWidth();
      let max_curreny = Math.max.apply(null, [this.resultData.delivered_revenue, this.resultData.booked_revenue, this.resultData.target]);
      max_curreny = NumberFormat.nFormatter(max_curreny, 0, this.currencyFormat);
      this.resultData.delivered_revenue = Number(NumberFormat.nFormatter(this.resultData.delivered_revenue, 2, this.currencyFormat, max_curreny.si)) + max_curreny.symbol;
      this.resultData.booked_revenue = Number(NumberFormat.nFormatter(this.resultData.booked_revenue, 2, this.currencyFormat, max_curreny.si)) + max_curreny.symbol;
      this.resultData.target = Number(NumberFormat.nFormatter(this.resultData.target, 2, this.currencyFormat, max_curreny.si)) + max_curreny.symbol;

      let max_inv_imp = Math.max.apply(null, [this.resultData.inventory, this.resultData.impressions]);
      max_inv_imp = NumberFormat.nFormatter(max_inv_imp, 0, 'en-US');
      this.resultData.inventory = Number(NumberFormat.nFormatter(this.resultData.inventory, 0, this.currencyFormat, max_inv_imp.si)) + max_inv_imp.symbol;
      this.resultData.impressions = Number(NumberFormat.nFormatter(this.resultData.impressions, 0, this.currencyFormat, max_inv_imp.si)) + max_inv_imp.symbol;


      this.hoverGraphData.labels = result['daily_inventory_and_impressions'].map(data=>data.day);
      var impList = result['daily_inventory_and_impressions'].map(data=>data.impressions__sum);
      var invList = result['daily_inventory_and_impressions'].map(data=>data.inventory__sum);


      let ticks= [0];
      let max = Math.max.apply(null, impList.concat(invList));
      max = NumberFormat.nFormatter(max, 2, 'en-US');
      ticks.push(Math.ceil(Number((max.value*0.35).toFixed(2))));
      ticks.push(Math.ceil(Number((max.value*0.70).toFixed(2))));
      ticks.push(Math.ceil(max.value));

      impList = impList.map(el => { return Number(NumberFormat.nFormatter(el, 2, 'en-US', max.si)) });
      invList = invList.map(el => { return Number(NumberFormat.nFormatter(el, 2, 'en-US', max.si)) });

      this.impGraph.series = [impList];
      this.inventoryGraph.series = [invList];
      this.length = impList.length;
      const impData = {'name': 'impression', 'data': impList};
      const invData = {'name': 'inventory', 'data': invList};
      this.hoverGraphData.series = [impData, invData];
      
      
      this.hoverGraphOptions.axisY = {
        labelInterpolationFnc: function(value) {
          return value.toString() + max.symbol;
        },
        type: FixedScaleAxis,
        ticks: ticks,
        low: 0
      }
    }, error => {
      console.log(error);
      if (!this.ran) {
        this.ran = true;
        this.getData();
      }
    });
  }

  setLoader() {
    setTimeout(() => {
      this.loaded = true;
    }, 500);
    this.isTooltip = true;
  }

  removeLoader() {
    this.isTooltip = false;
    this.loaded = false
  }   
}

