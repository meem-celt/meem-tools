import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { FormatNumberPipe } from 'src/app/_pipes/formatNumber/format-number.pipe';

@Component({
  selector: 'app-advertiser-revenue',
  templateUrl: './advertiser-revenue.component.html',
  styleUrls: ['./advertiser-revenue.component.scss']
})
export class AdvertiserRevenueComponent implements OnInit {
  @Input() id;
  @Output() public expandGraph = new EventEmitter<boolean>();
  revenueData;
  currentMonth;
  currentYear;
  expand: boolean = false;
  data = [];
  dataExpand:any;
  constructor(private service: ApiService, private dataShareService:DataShareService, private numberPipe: FormatNumberPipe ) { }

  ngOnInit() {
    this.service.getChannelsAdvertiserDetailById(this.id).subscribe(result => {
      this.revenueData = result;
    });
    this.currentYear = this.dataShareService.getCurrentMonthAndYear().currentYear;
    this.currentMonth = (this.dataShareService.getCurrentMonthAndYear().currentMonth);
    this.service.getMonthlyRevenue(this.id).subscribe(res =>{
      res.forEach((result,index) => {
         if( index >= 0 && index <= 7) {
            result.bookedRevenue__sum = 10;
            result.deliveredRevenue__sum = 9;
            result.target__sum = 8;
            this.data.push(result)
         }
      });
     this.dataExpand = res;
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
    this.data = [... this.data];
  }
}
