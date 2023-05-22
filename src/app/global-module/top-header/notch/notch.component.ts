import { Component, ViewChild, ElementRef, ChangeDetectorRef, OnInit } from '@angular/core';
import { IChartistAnimationOptions, IChartistData, ILineChartOptions, FixedScaleAxis } from 'chartist';
import { ChartEvent, ChartType } from 'ng-chartist';
import { ApiService } from '../../../_services/api.service';
import { Notch } from './notch';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { addDays, eachDayOfInterval } from 'date-fns/esm';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-notch',
  templateUrl: './notch.component.html',
  styleUrls: ['./notch.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class NotchComponent implements OnInit {
  hideNotch = false;
  isTooltip:Boolean = false;
  resultData: Notch;
  type: ChartType = 'Line';

  inventoryGraph: IChartistData = { series: [] };
  impGraph: IChartistData = { series: [] };
  ran = false;
  length = 7;
  rangeDates = [];
  currencyFormat: string;
  screenWidth: number;
  targetBookedSame = false;
  includeReconIconRoutes = ["/core","/channels"];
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
      top: 2,
      bottom: 2,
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
        if (index === 0 || index === label.length - 1 ) {
          return date.getDate() + '\n' + new Intl.DateTimeFormat('en', { month: 'short' }).format(date).toUpperCase();
        }
        return date.getDate();
      }
    },
  };

  @ViewChild('target') target: ElementRef;
  @ViewChild('booked') booked: ElementRef;
  @ViewChild('targetArrow') targetArrow: ElementRef;
  @ViewChild('bookedArrow') bookedArrow: ElementRef;

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private service: ApiService,
    private mixpanelService: MixpanelService,
    private preference: PrefrencesService,
    private router: Router,
    private utils: UtilsService,
    private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.service.getConfiguration('type=Dashboard').subscribe({ next: result => {
      let notch = result.find(dash => dash.name == 'notch');
      this.hideNotch = !!notch?.config?.hide;

      if (!this.hideNotch) {
        this.resultData = new Notch();
        this.screenWidth = window.screen.width;
        this.preference.getPreferences().subscribe(result => {
          this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
          this.getData();
        });
      }
    }, error: error => {
      this.hideNotch = true;
    }});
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
    if (data.booked === data.target) {
      this.targetBookedSame = true;
    } else {
      this.targetBookedSame = false;
    }
    this.setArrowPosition();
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
    this.cdr.detectChanges();
  }

  getData() {
    this.startTime = new Date().getTime();
    this.service.getNotchData().subscribe({ next: result => {
      Object.keys(result).forEach((obj)=>{
        if(obj==='new_campaigns'){  
          this.resultData.new_campaigns.value = result['new_campaigns'];
        }else{
          this.resultData[obj] = result[obj];
        }
      });    
      this.getWidth();
      let max_curreny = Math.max.apply(null, [this.resultData.delivered_revenue, this.resultData.booked_revenue, this.resultData.target]);
      max_curreny = NumberFormat.nFormatter(max_curreny, 0, this.currencyFormat);
      this.resultData.delivered_revenue = Number(NumberFormat.nFormatter(this.resultData.delivered_revenue, 2, this.currencyFormat, max_curreny.si)) + max_curreny.symbol;
      this.resultData.booked_revenue = Number(NumberFormat.nFormatter(this.resultData.booked_revenue, 2, this.currencyFormat, max_curreny.si)) + max_curreny.symbol;
      this.resultData.target = Number(NumberFormat.nFormatter(this.resultData.target, 2, this.currencyFormat, max_curreny.si)) + max_curreny.symbol;

      let today_revenue = NumberFormat.nFormatter(this.resultData.today_revenue, 2, this.currencyFormat);
      this.resultData.today_revenue = Number(today_revenue['value']) + today_revenue['symbol'];


      let max_inv_imp = Math.max.apply(null, [this.resultData.inventory, this.resultData.impressions]);
      max_inv_imp = NumberFormat.nFormatter(max_inv_imp, 0, 'en-US');
      const inventory = NumberFormat.nFormatter(this.resultData.inventory, 0, 'en-US');
      const impressions = NumberFormat.nFormatter(this.resultData.impressions, 0, 'en-US');
      this.resultData.inventory = Number(inventory['value']) + inventory['symbol'];
      this.resultData.impressions = Number(impressions['value']) + impressions['symbol'];

      let impList =[0, 0, 0, 0, 0, 0, 0, 0] , invList = [0, 0, 0, 0, 0, 0, 0, 0];
      if (result['daily_inventory_and_impressions'].length > 0) {
        this.hoverGraphData.labels = result['daily_inventory_and_impressions'].map(data=>data.day);
        impList = result['daily_inventory_and_impressions'].map(data=>data.impressions__sum);
        invList = result['daily_inventory_and_impressions'].map(data=>data.inventory__sum);
      } else {
        this.hoverGraphData.labels = eachDayOfInterval({start: new Date(), end: addDays(new Date(), 7)});
      }


      let ticks= [0];
      let max = Math.max.apply(null, impList.concat(invList));
      if (max === 0) {
        max = 2;
      }
      max = NumberFormat.nFormatter(max, 2, 'en-US');
      const maxSi = max.si;
      const maxValue = max.value;
      ticks.push(Math.ceil(Number((maxValue*0.35).toFixed(2))));
      ticks.push(Math.ceil(Number((maxValue*0.70).toFixed(2))));
      ticks.push(Math.ceil(maxValue));
      impList = impList.map(el => { return Number(NumberFormat.nFormatter(el, 2, 'en-US', maxSi)) });
      invList = invList.map(el => { return Number(NumberFormat.nFormatter(el, 2, 'en-US', maxSi)) });

      this.impGraph.series = [impList];
      this.inventoryGraph.series = [invList];
      this.length = impList.length;
      const impData = {'name': 'impression', 'data': impList};
      const invData = {'name': 'inventory', 'data': invList};
      this.hoverGraphData.series = [invData, impData];
      
      
      this.hoverGraphOptions.axisY = {
        labelInterpolationFnc: function(value) {
          return value.toString() + ' ' + max.symbol;
        },
        type: FixedScaleAxis,
        ticks: ticks,
        low: 0
      }
      this.cdr.detectChanges();
      this.endTime = new Date().getTime();
      this.mixpanelWidgetEvent();
    }, error: error => {
      if (!this.ran) {
        this.ran = true;
        this.getData();
      }
    }});
  }

  setLoader() {
    this.loaded = false;
    this.isTooltip = true;
    setTimeout(() => {
      this.loaded = true;
      this.cdr.detectChanges();
    }, 200);
  }

  setArrowPosition() {
    if (this.target) {
      let targetStyle = window.getComputedStyle(this.target.nativeElement, null);
      let right = parseInt(targetStyle.getPropertyValue("right").split('p')[0]);
      this.targetArrow.nativeElement.setAttribute('style', 'right:' + (right - 1) + 'px');
    }
    if (this.booked) {
      let bookedStyle = window.getComputedStyle(this.booked.nativeElement, null);
      let bookedRight = parseInt(bookedStyle.getPropertyValue("right").split('p')[0]);
      this.bookedArrow.nativeElement.setAttribute('style', 'right:' + (bookedRight - 1) + 'px');
      if (this.targetBookedSame) {
        this.targetArrow.nativeElement.setAttribute('style', 'right:' + (bookedRight - 1) + 'px');
      }
    }
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated('Sticky Header Widget', false, this.startTime, this.endTime);
  }
  
  clickAbiltyOnCampaign() {
    let index = this.includeReconIconRoutes.findIndex(ele => ele === this.router.url);
    if (index > -1) {
      return true;
    } else {
      return false;
    }
  }
  
  getDynamicTab(objectState) {
    let element = objectState.toLowerCase();
    this.service.getWidgetTabConfigurations(element).subscribe(config => {
      if (config.results.length > 0) {
        this.utils.addEntityTab(config.results[0]);
      }
    });
  }
}

