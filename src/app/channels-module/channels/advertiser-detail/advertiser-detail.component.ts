import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { Router, Route, ActivatedRoute } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { TabHeadingDirective } from 'ngx-bootstrap/tabs/public_api';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { FormatNumberPipe } from 'src/app/_pipes/formatNumber/format-number.pipe';

@Component({
  selector: 'app-advertiser-detail',
  templateUrl: './advertiser-detail.component.html',
  styleUrls: ['./advertiser-detail.component.scss']
})
export class AdvertiserDetailComponent implements OnInit {
  id: string;
  revenueData;
  currentMonth;
  currentYear;
  advertiser;
  @Output() public expandGraph = new EventEmitter<boolean>();
  expand: boolean = false;

  data: any = [{
    month: 'October',
    label: 'Oct',
    target: 80,
    booked: 40,
    delivered: 20
  }, {
    month: 'November',
    label: 'Nov',
    target: 55,
    booked: 75,
    delivered: 70
  }, {
    month: 'December',
    label: 'Dec',
    target: 65,
    booked: 60,
    delivered: 35
  }, {
    month: 'January',
    label: 'Jan',
    target: 50,
    booked: 60,
    delivered: 40
  }, {
    month: 'February',
    label: 'Feb',
    target: 42,
    booked: 32,
    delivered: 0
  }, {
    month: 'March',
    label: 'Mar',
    target: 60,
    booked: 49,
    delivered: 0
  },
  {
    month: 'April',
    label: 'Apr',
    target: 48,
    booked: 55,
    delivered: 0
  },
  {
    month: 'May',
    label: 'May',
    target: 50,
    booked: 60,
    delivered: 0
  }].reverse();

  dataExpand: any = [{
    month: 'January 2019',
    label: 'Jan \'19',
    target: 60,
    booked: 40,
    delivered: 20
  },
  {
    month: 'February 2019',
    label: 'Feb \'19',
    target: 60,
    booked: 40,
    delivered: 30
  },
  {
    month: 'March 2019',
    label: 'Mar \'19',
    target: 160,
    booked: 40,
    delivered: 15
  },
  {
    month: 'April 2019',
    label: 'Apr \'19',
    target: 60,
    booked: 40,
    delivered: 35
  },
  {
    month: 'May 2019',
    label: 'May \'19',
    target: 60,
    booked: 40,
    delivered: 20
  },
  {
    month: 'June 2019',
    label: 'Jun \'19',
    target: 60,
    booked: 40,
    delivered: 10
  },
  {
    month: 'July 2019',
    label: 'Jul \'19',
    target: 60,
    booked: 40,
    delivered: 28
  },
  {
    month: 'September 2019',
    label: 'Sep \'19',
    target: 60,
    booked: 40,
    delivered: 38
  },
  {
    month: 'October',
    label: 'Oct \'19',
    target: 60,
    booked: 40,
    delivered: 20
  }, {
    month: 'November',
    label: 'Nov \'19',
    target: 55,
    booked: 75,
    delivered: 70
  }, {
    month: 'December',
    label: 'Dec \'19',
    target: 65,
    booked: 60,
    delivered: 35
  }, {
    month: 'January',
    label: 'Jan \'20',
    target: 50,
    booked: 60,
    delivered: 40
  }, {
    month: 'February',
    label: 'Feb \'20',
    target: 42,
    booked: 32,
    delivered: 0
  }, {
    month: 'March',
    label: 'Mar \'20',
    target: 60,
    booked: 49,
    delivered: 0
  },
  {
    month: 'April',
    label: 'Apr \'20',
    target: 48,
    booked: 55,
    delivered: 0
  },
  {
    month: 'May',
    label: 'May \'20',
    target: 50,
    booked: 60,
    delivered: 0
  }].reverse();

  constructor(private route: ActivatedRoute, private service: ApiService,
    private dataShareService: DataShareService, private numberPipe: FormatNumberPipe) { }
  ngOnInit() {
    this.route.params.subscribe(params => {
      this.id = params['id'];
    });
    this.service.getChannelsAdvertiserDetailById(this.id).subscribe(result => {
      this.revenueData = result;
    });
    this.currentYear = this.dataShareService.getCurrentMonthAndYear().currentYear;
    this.currentMonth = (this.dataShareService.getCurrentMonthAndYear().currentMonth);
    this.getAdvertiser();
  }

  getAdvertiser() {
    this.service.getChannelsAdvertiser().subscribe(data => {
      data.result.forEach(result => {
        if (result.id === parseInt(this.id)) {
          this.advertiser = result;
        }
      });
    });
  }

  loadData(event) {
    console.log(event);
  }

  toggleExpand() {
    this.expand = !this.expand;
    this.expandGraph.emit(this.expand);
    let temp = [... this.data];
    this.data = [...this.dataExpand];
    this.dataExpand = [...temp];
    // this.data = [... this.data];
  }
}

