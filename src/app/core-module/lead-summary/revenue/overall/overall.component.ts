import { Component, OnInit, Input, ViewChild, ElementRef, OnChanges, SimpleChange, SimpleChanges } from '@angular/core';
import { addMonths, subMonths, format } from 'date-fns';
import { RevenueGraphData } from '../revenue.component';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-overall',
  templateUrl: './overall.component.html',
  styleUrls: ['./overall.component.scss']
})
export class OverallComponent implements OnChanges{
  @Input() expand: boolean;
  
  data: RevenueGraphData[]; 
  currentMonth = true;
  currentMidDate = new Date();
  previousMidDate = subMonths(new Date(), 7);
  nextMidDate = null;
  previousAction: String;


  constructor(private api: ApiService) {
    this.overallGraph(this.currentMidDate);
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.expand && changes.expand.currentValue !== undefined) {
      this.data = [];
      this.overallGraph(this.currentMidDate);
    }
  }

  loadData(event) {
    const date = event.date;
    this.previousAction = event.action;
    if (addMonths(date, this.expand ? 14 : 7) > new Date()) {
      this.nextMidDate = null;
    } else {
      this.nextMidDate = addMonths(date, this.expand ? 14 : 7);
    }
    this.previousMidDate = subMonths(date, this.expand ? 14 : 7);
    this.overallGraph(date);
  }

  getOverallDates(month) {
    const start_date = subMonths(new Date(month), this.expand ? 12 : 4);
    const end_date = addMonths(new Date(month), this.expand ? 3 : 3);
    return {
      "start_date": format(start_date, 'yyyy-MM-dd'),
      "end_date": format(end_date, 'yyyy-MM-dd')
    }
  }

  overallGraph(date) {
    this.currentMidDate = date;
    let params = {
        "report_parameters": {
        'time_dimension': "monthly",
        "date_range" : this.getOverallDates(date),
        "metrics": [
          "bookedRevenue",
          "deliveredRevenue",
          "target"
        ],
        "order_by": [
            {
                "field_name": "monthly"
            }
        ]
      }
    };
    const url = "core/salesPersonMetrics/metrics/";
    this.api.postBaseURL(url, params).subscribe(result => {
      let temp = [];
      result.forEach(element => {
        const date = new Date(element.monthly);
        const t = {
          month: format(date, 'MMMM'),
          label: format(date, "MMM '''").concat(format(date, 'yy')),
          target: element.target__sum,
          booked: element.bookedRevenue__sum,
          delivered: element.deliveredRevenue__sum
        }
        temp.push(t);
      });
      this.finalDataToGraph(temp);
    });
  }

  finalDataToGraph(data) {
    const remaning = (this.expand ? 15 : 7) - data.length;
    if (remaning !== 0) {
      if(this.previousAction === 'left') {
        this.previousMidDate = null;
        for (let i=0; i < remaning; i++ ) {
          const t = {
            month: i,
            label: i.toString() + "empty",
            target: 0,
            booked: 0,
            delivered: 0
          };
          data.splice(0, 0, t);
        }
      } else {
        for (let i=0; i < remaning; i++ ) {
          const t = {
            month: i,
            label: i.toString() + "empty",
            target: 0,
            booked: 0,
            delivered: 0
          };
          data.push(t);
        }
        this.nextMidDate = null;
      }
    }
    
    this.data = data.reverse();
  }
}
